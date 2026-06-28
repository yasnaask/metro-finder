import json
import math
import os

# اینجا دیتای JSON رو می‌خونیم و تبدیل می‌کنیم به گراف
# ساختار داده‌مون یه دیکشنری تو دیکشناریه - ساده ولی کارساز

DATA_PATH = os.path.join(os.path.dirname(__file__), 'stations.json')

_stations = None
_graph = None


def _load():
    """یه بار لود می‌کنه، بعدش کش می‌مونه"""
    global _stations, _graph

    if _stations is not None:
        return

    with open(DATA_PATH, encoding='utf-8') as f:
        raw = json.load(f)

    # ایستگاه‌های غیرفعال رو حذف می‌کنیم
    _stations = {k: v for k, v in raw.items() if not v.get('disabled', False)}

    # گراف می‌سازیم - هر یال وزنش فاصله جغرافیاییه (کیلومتر)
    _graph = {name: {} for name in _stations}

    for name, info in _stations.items():
        for neighbor in info.get('relations', []):
            if neighbor in _stations:
                d = _haversine(
                    float(info['latitude']), float(info['longitude']),
                    float(_stations[neighbor]['latitude']),
                    float(_stations[neighbor]['longitude'])
                )
                _graph[name][neighbor] = d
                _graph[neighbor][name] = d  # گراف بدون جهته


def _haversine(lat1, lon1, lat2, lon2):
    """فاصله بین دو نقطه جغرافیایی رو حساب می‌کنه - فرمول کروی زمین"""
    R = 6371  # شعاع زمین به کیلومتر
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon/2)**2
    return R * 2 * math.asin(math.sqrt(a))


def get_graph():
    _load()
    return _graph


def get_stations():
    _load()
    return _stations


def nearest_station(lat, lon):
    """نزدیک‌ترین ایستگاه به موقعیت کاربر رو پیدا می‌کنه"""
    _load()
    best = min(
        _stations.items(),
        key=lambda item: _haversine(lat, lon,
                                    float(item[1]['latitude']),
                                    float(item[1]['longitude']))
    )
    return best[0]  # اسم ایستگاه


def station_fa_name(name):
    """اسم فارسی ایستگاه - اگه نداشت همون انگلیسی"""
    _load()
    s = _stations.get(name, {})
    return s.get('translations', {}).get('fa', name)


def enrich_path(path):
    """
    مسیر خام رو تبدیل می‌کنه به اطلاعات کامل برای نمایش
    شامل اسم فارسی، رنگ خط، مختصات و...
    """
    _load()
    result = []
    for i, name in enumerate(path):
        s = _stations[name]
        prev = _stations[path[i-1]] if i > 0 else None

        # آیا تعویض خط داریم؟
        transfer = False
        if prev:
            prev_lines = set(prev.get('lines', []))
            curr_lines = set(s.get('lines', []))
            transfer = prev_lines.isdisjoint(curr_lines)

        result.append({
            'name': name,
            'fa': station_fa_name(name),
            'lat': float(s['latitude']),
            'lon': float(s['longitude']),
            'lines': s.get('lines', []),
            'colors': s.get('colors', ['#888888']),
            'transfer': transfer,
            'amenities': {
                'atm': s.get('atm', False),
                'wc': s.get('wc', False),
                'wifi': s.get('freeWifi', False),
                'elevator': s.get('elevator', False),
            }
        })
    return result
