"""
Main Routes Blueprint - API Endpoints for Student Portal
"""
import os
from datetime import datetime
from flask import Blueprint, request, jsonify, current_app, session
from werkzeug.utils import secure_filename
from . import db
from .models import Building, Floor, Room, Asset, Ticket, User
from .email_utils import send_ticket_email
from .auth_routes import user_login_required

main_bp = Blueprint('main', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@main_bp.route('/api/health', methods=['GET'])
def index():
    """Health check endpoint."""
    return jsonify({'status': 'ok', 'message': 'Vyas Smart-Room API is running'})

@main_bp.route('/api/report/form-data', methods=['GET'])
def report_form_data():
    """
    Returns required data to build the report form (buildings, floors, issue types).
    Supports auto-selection via ?room=VY404.
    """
    room_param = request.args.get('room', '').strip().upper()
    selected_building = None
    selected_floor = None
    selected_room = None
    
    if room_param:
        room_param = room_param.replace('-', '')
        if room_param.startswith('VY') and len(room_param) >= 4:
            room = Room.query.filter(Room.number == room_param).first()
            if room:
                selected_room = room.id
                selected_floor = room.floor_id
                selected_building = room.floor.building_id if room.floor else None
    
    building = Building.query.filter_by(name='Vyas').first()
    floors = []
    if building:
        floors = Floor.query.filter_by(building_id=building.id).order_by(Floor.level).all()
        selected_building = building.id
    
    issue_types = [
        {'id': 'electrical', 'label': 'Electrical Issue'},
        {'id': 'plumbing', 'label': 'Plumbing Issue'},
        {'id': 'furniture', 'label': 'Furniture/Bench Damage'},
        {'id': 'projector', 'label': 'Projector/AV Equipment'},
        {'id': 'ac', 'label': 'Air Conditioning'},
        {'id': 'lighting', 'label': 'Lighting'},
        {'id': 'computer', 'label': 'Computer/Lab Equipment'},
        {'id': 'cleaning', 'label': 'Cleaning Required'},
        {'id': 'lift_breakdown', 'label': 'Lift Not Working'},
        {'id': 'door_error', 'label': 'Door Error'},
        {'id': 'light_broken', 'label': 'Light/Fan Broken'},
        {'id': 'other', 'label': 'Other'}
    ]
    
    return jsonify({
        'success': True,
        'building': building.to_dict() if building else None,
        'floors': [f.to_dict() for f in floors],
        'issue_types': issue_types,
        'selected_building': selected_building,
        'selected_floor': selected_floor,
        'selected_room': selected_room,
        'room_param': room_param
    })

@main_bp.route('/api/report', methods=['POST'])
def submit_report():
    """
    Submit a new maintenance ticket.
    Consumes FormData because of possible image uploads.
    """
    # For public reporting, use form data instead of session
    reporter_name = request.form.get('reporter_name', '').strip()
    prn = request.form.get('prn', '').strip()
    reporter_email = request.form.get('reporter_email', '').strip()

    room_id = request.form.get('room_id')
    asset_id = request.form.get('asset_id')
    issue_type = request.form.get('issue_type', '').strip()
    description = request.form.get('description', '').strip()
    
    errors = []
    if not reporter_name: errors.append('Name is required')
    if not prn: errors.append('PRN is required')
    if not reporter_email: errors.append('Email is required')
    if not room_id: errors.append('Room is required')
    if not issue_type: errors.append('Issue type is required')
    if not description: errors.append('Description is required')
    
    if errors:
        return jsonify({'success': False, 'errors': errors}), 400
    
    image_filename = None
    if 'image' in request.files:
        file = request.files['image']
        if file and file.filename and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            filename = f"{timestamp}_{filename}"
            file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
            file.save(file_path)
            image_filename = filename
    
    try:
        ticket = Ticket(
            room_id=int(room_id),
            asset_id=int(asset_id) if asset_id else None,
            issue_type=issue_type,
            description=description,
            image_filename=image_filename,
            reporter_id=None, # Public report has no user ID
            reporter_name=reporter_name,
            prn=prn,
            reporter_email=reporter_email.lower(),
            status=Ticket.STATUS_OPEN
        )
        
        db.session.add(ticket)
        
        if asset_id:
            asset = Asset.query.get(int(asset_id))
            if asset:
                asset.status = Asset.STATUS_BROKEN
                
        db.session.commit()
        
        try:
            send_ticket_email(ticket, action='created')
        except Exception as e:
            print(f"Failed to send email: {e}")
            
        return jsonify({
            'success': True,
            'ticket_id': ticket.id,
            'message': 'Ticket submitted successfully'
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'errors': [str(e)]}), 500


@main_bp.route('/api/floors/<int:building_id>', methods=['GET'])
def get_floors(building_id):
    floors = Floor.query.filter_by(building_id=building_id).order_by(Floor.level).all()
    return jsonify({
        'success': True,
        'floors': [floor.to_dict() for floor in floors]
    })


@main_bp.route('/api/rooms/floor/<int:floor_id>', methods=['GET'])
def get_rooms_by_floor(floor_id):
    rooms = Room.query.filter_by(floor_id=floor_id).all()
    return jsonify({
        'success': True,
        'rooms': [{
            **room.to_dict(),
            'status': room.status,
            'has_open_tickets': room.has_open_tickets
        } for room in rooms]
    })


@main_bp.route('/api/room/<room_number>', methods=['GET'])
def get_room_by_number(room_number):
    room = Room.query.filter_by(number=room_number.upper()).first()
    if not room:
        return jsonify({'success': False, 'error': 'Room not found'}), 404
    
    return jsonify({
        'success': True,
        'room': {
            **room.to_dict(),
            'status': room.status,
            'has_open_tickets': room.has_open_tickets
        }
    })


@main_bp.route('/api/assets/<int:room_id>', methods=['GET'])
def get_assets(room_id):
    assets = Asset.query.filter_by(room_id=room_id).all()
    return jsonify({
        'success': True,
        'assets': [asset.to_dict() for asset in assets]
    })


@main_bp.route('/api/buildings', methods=['GET'])
def get_buildings():
    buildings = Building.query.all()
    return jsonify({
        'success': True,
        'buildings': [building.to_dict() for building in buildings]
    })

# /api/me has been moved to auth_routes.py (/api/auth/me) as it makes more sense there.
# It's better to manage user profile info inside the auth blueprint context since it relies on session.
