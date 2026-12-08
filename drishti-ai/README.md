# Drishti AI — run & train

## 1. Run (5 minutes)
```
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```
Open http://localhost:8000 and allow camera + microphone (use Chrome/Edge).
First run downloads yolov8n.pt (needs internet once).
Phone testing: browsers need HTTPS for camera, so tunnel it:  `ngrok http 8000`  (or deploy on Render).
Hindi voice: install a Hindi voice in the phone/PC text-to-speech settings if you hear English accent only.

## 2. Use PostgreSQL (as in synopsis)
```
createdb drishti
export DATABASE_URL=postgresql://USER:PASS@localhost/drishti     # Windows: set DATABASE_URL=...
```
Tables are created automatically. Without it, SQLite is used.

## 3. Train the currency model (required for the Currency feature)
1. Collect data: 300+ photos per note (10, 20, 50, 100, 200, 500, 2000), both sides, folded/crumpled/old notes,
   different lights, backgrounds, hands holding. Use the real phone camera you will demo with.
2. Label: upload to roboflow.com (free) or use LabelImg. Draw one box per note, class name = the value only (`500`).
   Export as "YOLOv8" format. Use ~70% train / 20% valid / 10% test.
3. Train on free Google Colab (Runtime > GPU):
```
!pip install ultralytics
from ultralytics import YOLO
model = YOLO("yolov8n.pt")
model.train(data="/content/dataset/data.yaml", epochs=60, imgsz=480, batch=16, patience=15)
```
4. Check results/val metrics: aim for mAP50 above 0.90 and test on photos NOT in the training set.
5. Copy `runs/detect/train/weights/best.pt` to `backend/models/currency.pt` and restart the server.

## 4. Optional: train obstacles for your area (steps, potholes, open drain, stairs)
Same steps as above, new classes, save as another .pt, then change `det = YOLO("...")` in main.py.

## 5. Demo checklist
- Test in good light, steady hand. Bad light/blur is announced aloud by the app.
- Say "help" first; show Hindi/English switch; show Guide mode; show currency with your trained model.
- Keep the safety message: assistive tool only, not a replacement for a white cane.

## 6. Use on mobile and anywhere (deploy once, open from any phone)
Phone browsers only allow the camera on HTTPS, so a downloaded file alone will not work. Deploy once and you get a public link.
**Easiest: Hugging Face Spaces (free)**
1. huggingface.co > New Space > SDK: Docker > Blank.
2. Upload the whole `drishti-ai` folder (Dockerfile must be at the top level). Add your `backend/models/currency.pt` after training.
3. Wait for the build. Your link is `https://YOUR-NAME-drishti.hf.space`.
**Alternative: Render** > New Web Service > connect your GitHub repo > Runtime: Docker.
**Install as an app (PWA)**
- Android Chrome: open the link > menu > Install app / Add to Home screen.
- iPhone Safari: open the link > Share > Add to Home Screen.
- Windows/Mac Chrome or Edge: install icon in the address bar.
Notes: the AI runs on the server, so the phone needs internet. Free servers sleep when idle (first request can take about 30 seconds). Voice commands work best on Android Chrome; on iPhone use the buttons.

## 7. Real Android app (APK) using the phone camera and speaker
The `mobile` folder wraps the same interface as a native app (Capacitor). It uses the phone camera, native Hindi/English text-to-speech and native voice commands. The AI still runs on your deployed server (section 6), so deploy that first.
1. Open `mobile/www/config.js` and put your server link (e.g. `https://yourname-drishti.hf.space`). You can also change it later inside the app under Account & settings.
2. Create a free GitHub account and a new repository. Upload the whole `drishti-ai` folder (keep the `.github` folder).
3. On GitHub open the Actions tab > "Build Android APK" > Run workflow. Wait about 5-8 minutes.
4. Open the finished run > Artifacts > download `drishti-apk` > unzip > send `app-debug.apk` to the phone.
5. On the phone open the APK and allow "install unknown apps" if asked. Allow Camera and Microphone on first start.
Alternative: install Android Studio and Node 22, then in `mobile` run `npm install`, `npx cap add android`, `python3 scripts/patch_android.py`, `npx cap sync android`, `npx cap open android`, then Build > Build APK.
For Play Store release you need a signed release build; the debug APK is fine for demos and projects.
