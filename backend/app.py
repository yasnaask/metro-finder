from flask import Flask, jsonify, request, render_template
import sys, os

# مسیر backend رو به path اضافه می‌کنیم
sys.path.insert(0, os.path.dirname(__file__))

from graph import get_graph, get_stations, nearest_station, enrich_path, station_fa_name
from dijkstra import shortest_path

app = Flask(
    __name__,
    template_folder='../frontend/templates',
    static_folder='../frontend/static'
)


# ─── صفحه اصلی ───────────────────────────────────────────────
@app.route('/')
def index():
    return render_template('index.html')


# ─── لیست همه ایستگاه‌ها برای dropdown ──────────────────────
@app.route('/api/stations')
def api_stations():
    stations = get_stations()
    result = []
    for name, info in stations.items():
        result.append({
            'id': name,
            'fa': info.get('translations', {}).get('fa', name),
            'lines': info.get('lines', []),
            'colors': info.get('colors', ['#888']),
            'lat': float(info['latitude']),
            'lon': float(info['longitude']),
        })
    # مرتب بر اساس اسم فارسی
    result.sort(key=lambda x: x['fa'])
    return jsonify(result)


# ─── مسیریابی ────────────────────────────────────────────────
@app.route('/api/route')
def api_route():
    origin = request.args.get('from')
    destination = request.args.get('to')

    if not origin or not destination:
        return jsonify({'error': 'مبدا و مقصد رو وارد کن'}), 400

    graph = get_graph()

    if origin not in graph or destination not in graph:
        return jsonify({'error': 'ایستگاه پیدا نشد'}), 404

    path, total_dist = shortest_path(graph, origin, destination)

    if path is None:
        return jsonify({'error': 'مسیری بین این دو ایستگاه وجود نداره'}), 404

    steps = enrich_path(path)

    # تعداد تعویض خط
    transfers = sum(1 for s in steps if s['transfer'])

    # تخمین زمان - هر ایستگاه ~5 دقیقه + هر تعویض 3 دقیقه
    est_time = (len(path) - 1) * 5 + transfers * 3

    return jsonify({
        'path': steps,
        'total_stations': len(path),
        'transfers': transfers,
        'distance_km': round(total_dist, 1),
        'est_minutes': est_time,
    })


# ─── نزدیک‌ترین ایستگاه ──────────────────────────────────────
@app.route('/api/nearest')
def api_nearest():
    try:
        lat = float(request.args.get('lat'))
        lon = float(request.args.get('lon'))
    except (TypeError, ValueError):
        return jsonify({'error': 'مختصات اشتباهه'}), 400

    name = nearest_station(lat, lon)
    stations = get_stations()
    info = stations[name]

    return jsonify({
        'id': name,
        'fa': info.get('translations', {}).get('fa', name),
        'lines': info.get('lines', []),
        'colors': info.get('colors', ['#888']),
        'lat': float(info['latitude']),
        'lon': float(info['longitude']),
    })


if __name__ == '__main__':
    print("متروفایندر داره اجرا می‌شه روی http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
