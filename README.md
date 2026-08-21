

<div align="center">

# 🚇 متروفایندر تهران


[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-3.0+-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com)
[![Leaflet](https://img.shields.io/badge/Leaflet.js-1.9-199900?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com)
[![License](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)](LICENSE)

یه وب‌اپ ساده  برای پیدا کردن بهترین مسیر مترو —
بدون نیاز به اینترنت، بدون API key


</div>

---

## ✨ امکانات

- 🗺️ **مسیریابی هوشمند** — کوتاه‌ترین مسیر بین هر دو ایستگاه با الگوریتم Dijkstra
- 📍 **موقعیت‌یاب** — پیدا کردن نزدیک‌ترین ایستگاه به موقعیت کاربر
- 🔄 **تعویض خط** — نشون دادن دقیق جاهایی که باید خط عوض کنی
- 🌙 **تم دارک** — رابط کاربری تاریک و فارسی RTL
- 📱 **ریسپانسیو** — روی موبایل و لپ‌تاپ یکسان کار می‌کنه
- ⚡ **آفلاین** — بعد از یه بار اجرا، نیازی به اینترنت نداره

## 🛠️ تکنولوژی‌ها

| بخش | ابزار |
|-----|-------|
| Backend | Python 3.10 + Flask |
| الگوریتم | Dijkstra (پیاده‌سازی دستی، بدون کتابخونه) |
| نقشه | Leaflet.js + OpenStreetMap |
| داده | [tehran-metro-data](https://github.com/mostafa-kheibary/tehran-metro-data) |
| فرانت | HTML / CSS / Vanilla JS |

## 🚀 نصب و اجرا

```bash
# ۱. کلون کردن پروژه
git clone https://github.com/yasnaask/metro-finder.git
cd metro-finder

# ۲. نصب وابستگی‌ها
pip install flask

# ۳. اجرا
cd backend
python3 app.py
```

بعد برو روی `http://localhost:5000` 🎉

## 🔌 API Endpoints

| Endpoint | توضیح |
|----------|-------|
| `GET /api/stations` | لیست همه ایستگاه‌ها |
| `GET /api/route?from=X&to=Y` | مسیریابی بین دو ایستگاه (X و Y: `id` ایستگاه‌ها) |
| `GET /api/nearest?lat=X&lon=Y` | نزدیک‌ترین ایستگاه به مختصات |

## 🙏 تشکر

داده‌های ایستگاه‌های مترو از پروژه عالی
[tehran-metro-data](https://github.com/mostafa-kheibary/tehran-metro-data)
گرفته شده. ممنون از زحماتشون 🙌
