"""
Authentication Routes Blueprint (JSON API)
Handles unified login, signup, email verification, and password setup.
"""
from functools import wraps
import os
from flask import Blueprint, request, jsonify, session, redirect, current_app, url_for
from werkzeug.security import generate_password_hash, check_password_hash
from itsdangerous import URLSafeTimedSerializer
from . import db
from .models import User
from .email_utils import send_verification_email, send_password_reset_email

auth_bp = Blueprint('auth', __name__)

def generate_verification_token(email):
    serializer = URLSafeTimedSerializer(current_app.config['SECRET_KEY'])
    return serializer.dumps(email, salt='email-verification-salt')

def confirm_verification_token(token, expiration=3600):
    serializer = URLSafeTimedSerializer(current_app.config['SECRET_KEY'])
    try:
        email = serializer.loads(
            token,
            salt='email-verification-salt',
            max_age=expiration
        )
    except:
        return False
    return email

def user_login_required(f):
    """API Decorator to require user login (reporter or admin)."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'success': False, 'error': 'Unauthorized', 'code': 'UNAUTHORIZED'}), 401
        return f(*args, **kwargs)
    return decorated_function

def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session or not session.get('is_admin'):
            return jsonify({'success': False, 'error': 'Admin access required', 'code': 'FORBIDDEN'}), 403
        return f(*args, **kwargs)
    return decorated_function

@auth_bp.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json() or request.form
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()
    
    user = User.query.filter_by(email=email).first()
    
    if user and user.check_password(password):
        if not user.is_verified:
            return jsonify({'success': False, 'error': 'Please verify your email address before logging in.', 'code': 'UNVERIFIED'}), 400
            
        session['user_id'] = user.id
        session['user_name'] = user.name
        session['is_admin'] = user.is_admin
        
        return jsonify({
            'success': True,
            'user': {
                'id': user.id,
                'name': user.name,
                'email': user.email,
                'is_admin': user.is_admin,
                'profile_photo': user.profile_photo
            }
        })
    else:
        return jsonify({'success': False, 'error': 'Invalid email or password.', 'code': 'INVALID_CREDENTIALS'}), 401

@auth_bp.route('/api/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'success': True, 'message': 'Logged out successfully.'})

@auth_bp.route('/api/auth/signup', methods=['POST'])
def signup():
    data = request.get_json() or request.form
    name = data.get('name', '').strip()
    prn = data.get('prn', '').strip()
    email = data.get('email', '').strip().lower()
    
    if not email.endswith('@mitwpu.edu.in'):
        return jsonify({'success': False, 'error': 'You must use a valid @mitwpu.edu.in email address.'}), 400
        
    existing_user = User.query.filter_by(email=email).first()
    if existing_user:
        if existing_user.is_verified:
            return jsonify({'success': False, 'error': 'This email is already registered and verified. Please log in.'}), 400
        else:
            token = generate_verification_token(email)
            existing_user.verification_token = token
            db.session.commit()
            verification_link = url_for('auth.verify_email', token=token, _external=True)
            try:
                send_verification_email(email, existing_user.name, verification_link)
            except Exception as e:
                print(f"ERROR: Failed to send verification email: {e}")
            return jsonify({'success': True, 'message': 'Verification email resent.'})

    token = generate_verification_token(email)
    user = User(
        name=name,
        prn=prn,
        email=email,
        is_verified=False,
        verification_token=token
    )
    db.session.add(user)
    db.session.commit()

    verification_link = url_for('auth.verify_email', token=token, _external=True)
    try:
        send_verification_email(email, name, verification_link)
    except Exception as e:
        print(f"ERROR: Failed to send verification email: {e}")

    return jsonify({'success': True, 'message': 'Signup successful. Please check your email to verify your account.'})

@auth_bp.route('/verify/<token>')
def verify_email(token):
    frontend_url = os.environ.get('FRONTEND_URL', 'http://localhost:5173')
    email = confirm_verification_token(token)
    if not email:
        return redirect(f"{frontend_url}/signup?error=invalid_token")
        
    user = User.query.filter_by(email=email).first()
    if not user:
        return redirect(f"{frontend_url}/signup?error=user_not_found")
        
    if user.is_verified:
        return redirect(f"{frontend_url}/login?message=already_verified")
        
    return redirect(f"{frontend_url}/setup-password?token={token}")

@auth_bp.route('/api/auth/setup-password', methods=['POST'])
def setup_password():
    data = request.get_json() or request.form
    token = data.get('token')
    password = data.get('password')
    
    email = confirm_verification_token(token)
    if not email:
        return jsonify({'success': False, 'error': 'Invalid or expired token.'}), 400
        
    if not password or len(password) < 8:
        return jsonify({'success': False, 'error': 'Password must be at least 8 characters long.'}), 400
        
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({'success': False, 'error': 'User not found.'}), 404
        
    user.set_password(password)
    user.is_verified = True
    user.verification_token = None
    db.session.commit()
    
    return jsonify({'success': True, 'message': 'Password set successfully.'})

@auth_bp.route('/api/auth/profile/upload-photo', methods=['POST'])
@user_login_required
def upload_profile_photo():
    import os
    from werkzeug.utils import secure_filename
    from datetime import datetime

    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

    def allowed_file(filename):
        return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

    if 'photo' not in request.files:
        return jsonify({'success': False, 'error': 'No file provided'}), 400

    file = request.files['photo']
    if not file or not file.filename:
        return jsonify({'success': False, 'error': 'No file selected'}), 400

    if not allowed_file(file.filename):
        return jsonify({'success': False, 'error': 'Invalid file type. Use PNG, JPG, GIF or WebP.'}), 400

    user = User.query.get(session['user_id'])

    if user.profile_photo:
        old_path = os.path.join(current_app.config['UPLOAD_FOLDER'], user.profile_photo)
        if os.path.exists(old_path):
            os.remove(old_path)

    filename = secure_filename(file.filename)
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    filename = f"profile_{user.id}_{timestamp}_{filename}"
    file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
    file.save(file_path)

    user.profile_photo = filename
    db.session.commit()

    return jsonify({'success': True, 'photo_url': f"/static/uploads/{filename}"})

@auth_bp.route('/api/auth/profile/remove-photo', methods=['POST'])
@user_login_required
def remove_profile_photo():
    import os
    user = User.query.get(session['user_id'])
    if user.profile_photo:
        old_path = os.path.join(current_app.config['UPLOAD_FOLDER'], user.profile_photo)
        if os.path.exists(old_path):
            os.remove(old_path)
        user.profile_photo = None
        db.session.commit()
    return jsonify({'success': True})

@auth_bp.route('/api/auth/forgot-password', methods=['POST'])
def forgot_password():
    data = request.get_json() or request.form
    email = data.get('email', '').strip().lower()
    user = User.query.filter_by(email=email).first()

    if user and user.is_verified:
        token = generate_verification_token(email)
        user.verification_token = token
        db.session.commit()
        reset_link = url_for('auth.reset_password', token=token, _external=True)
        try:
            send_password_reset_email(email, user.name, reset_link)
        except Exception as e:
            print(f'ERROR sending reset email: {e}')

    return jsonify({'success': True, 'message': 'If an account with that email exists, we have sent a password reset link.'})

@auth_bp.route('/reset-password/<token>')
def reset_password(token):
    frontend_url = os.environ.get('FRONTEND_URL', 'http://localhost:5173')
    email = confirm_verification_token(token)
    if not email:
        return redirect(f"{frontend_url}/forgot-password?error=invalid_token")
    return redirect(f"{frontend_url}/reset-password?token={token}")

@auth_bp.route('/api/auth/reset-password', methods=['POST'])
def do_reset_password():
    data = request.get_json() or request.form
    token = data.get('token')
    password = data.get('password')
    
    email = confirm_verification_token(token)
    if not email:
        return jsonify({'success': False, 'error': 'Invalid or expired reset token.'}), 400

    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({'success': False, 'error': 'Account not found.'}), 404

    if not password or len(password) < 8:
        return jsonify({'success': False, 'error': 'Password must be at least 8 characters.'}), 400

    user.set_password(password)
    user.verification_token = None
    user.is_verified = True
    db.session.commit()
    return jsonify({'success': True, 'message': 'Password reset successfully. You can now log in.'})

@auth_bp.route('/api/auth/me', methods=['GET'])
@user_login_required
def get_me():
    user = User.query.get(session['user_id'])
    return jsonify({
        'success': True,
        'user': {
            'id': user.id,
            'name': user.name,
            'email': user.email,
            'prn': user.prn or 'Admin',
            'is_admin': user.is_admin,
            'photo_url': f"/static/uploads/{user.profile_photo}" if user.profile_photo else None
        }
    })
