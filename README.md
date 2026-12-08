# Khai Pao · တရုတ်စကား

**ပအိုဝ်ႏ (`ပအိုဝ်ႏအငဝ်းထန်ႏ` / `ပအိုဝ်ႏစာ`) နှင့် မြန်မာ (`မြန်မာအသံထွက်` / `မြန်မာစာ`) နှစ်ဘာသာဖြင့် တရုတ်စကား အမေးအဖြေနှင့် စကားပြော လေ့လာရန် ဆော့ဝဲ။**

Bilingual Pa'O & Burmese Mandarin Chinese learning app featuring interactive quizzes, real-life conversations, Pinyin tone guides, AI tutor role-play, and instant pronunciation lookup.

---

## ပါဝင်သော သင်ခန်းစာနှင့် စကားစုများ

- **Unit 1–4 (Lv.1)**: အဓိကအစားအစာ၊ နှုတ်ဆက်·တောင်းပန်စကား၊ မိသားစုနှင့် တိရစ္ဆာန်၊ နိုင်ငံနှင့် မိတ်ဆက်
- **Unit 5–8 (Lv.2 · အလုပ်ခွင်)**: အလုပ်ခွင်အခြေခံ၊ လစာ/OT/ခွင့်တောင်းခြင်း၊ စက်ရုံဘေးကင်းရေးနှင့် အကူအညီ၊ ဆိုင်/ဈေးဝယ်/WeChat
- **Unit 9–12 (Lv.2–3 · နေ့စဉ်ဘဝအစုံ)**: ခရီးသွားနှင့် လမ်းညွှန်၊ ဆေးရုံနှင့် အရေးပေါ်၊ စားသောက်ဆိုင် မှာစား·ငွေရှင်း၊ အိမ်ခန်းငှား·ဘဏ်·ပါဆယ်·ရာသီဥတု·လူမှုရေး
- **စုစုပေါင်း**: ရုပ်ပုံပါ စကားလုံး **၉၅ လုံး** + ခေါင်းစဉ် ၁၆ ခုပါ လက်တွေ့သုံး စကားပြောဝါကျ **၁၂၂ ကြောင်း** + AI စကားပြောခန်း **၁၄ ခန်း**

---

## GitHub Releases မှ လွယ်ကူစွာ ဒေါင်းလုဒ်ဆွဲနည်း

Repository ညာဘက်ခြမ်းရှိ **Releases → Latest** ကို နှိပ်ပြီး လိုအပ်သော ဖိုင်ကို ဒေါင်းပါ:

1. **`khai-pao-chinese-vX.Y.Z.apk`** *(Android ဖုန်းအတွက် — အလွယ်ဆုံး!)*
   - ဒေါင်းလုဒ်ဆွဲပြီး ဖွင့်၍ *Install unknown apps* ခွင့်ပြုကာ **Install** နှိပ်ပါ။ Quiz ၁၂ ခု၊ မီနူး၊ စကားလုံး ၉၅ လုံး၊ စကားပြော ၁၂၂ ကြောင်းနှင့် Android တရုတ်အသံထွက် **အော့ဖ်လိုင်း** အပြည့်အစုံ ပါဝင်သည်။
2. **`khai-pao-chinese-offline-book-vX.Y.Z.html`** *(Install မလို Offline စာအုပ်)*
   - ဖုန်း Chrome / Safari သို့မဟုတ် ကွန်ပျူတာတွင် ၁ ချက်နှိပ်ပြီး **အော့ဖ်လိုင်း (Offline)** တန်းဖွင့်ကြည့်·ရှာဖွေ·အသံနားထောင်နိုင်သည်။
3. **`khai-pao-chinese-app-vX.Y.Z.zip`** *(ဆော့ဝဲအပြည့်အစုံ — Quiz + AI Tutor)*
   - Zip ဖြည်ပါ → Windows တွင် `start.bat` ကို ၂ ချက်နှိပ်ပါ (သို့မဟုတ် Mac / Linux / Android Termux တွင် `./start.sh` ရိုက်ဖွင့်ပါ)။
   - ဘရောက်ဆာတွင် `http://localhost:3000` ပွင့်လာပါမည်။ *(Node.js v22+ လိုအပ်သည်)*
4. **`khai-pao-chinese-static-web-vX.Y.Z.zip`** *(Web Hosting)*
   - Netlify Drop / Vercel / GitHub Pages တွင် တိုက်ရိုက်တင်သုံးရန် `dist/` ဖိုင်များ။
5. **`khai-pao-chinese-phrasebook-vX.Y.Z.csv` / `.json`**
   - Excel / Google Sheets ဖြင့် ကြည့်ရန် (`.csv` UTF-8) သို့မဟုတ် Developer များအတွက် (`.json`)။

---

## Release အသစ် အလိုအလျောက် ထုတ်နည်း (2 Clicks)

ဤ Repository တွင် `.github/workflows/release.yml` ထည့်သွင်းပြီးသား ဖြစ်ပါသည်။

- **နည်းလမ်း ၁ (ကလစ်နှိပ်ရုံဖြင့်)**: GitHub → **Actions** tab → **Build & Publish Release** → **Run workflow** → version (ဥပမာ `v1.0.1`) ထည့်ပြီး **Run** နှိပ်ပါ။ ၃–၅ မိနစ်အတွင်း **Releases** စာမျက်နှာတွင် Android **`.apk`** အပါအဝင် ဒေါင်းလုဒ်ဖိုင် ၆ မျိုးလုံး အလိုအလျောက် ပေါ်လာပါမည်။
- **နည်းလမ်း ၂ (Git Tag ဖြင့်)**:
  ```bash
  git tag v1.0.1
  git push origin v1.0.1
  ```

---

## Local Development / Export Commands

```bash
npm install
cp .env.example .env      # (Optional) add GEMINI_API_KEY for Gemini AI Tutor & TTS
npm run dev               # Start on http://localhost:3000
npm run build             # Build production web assets into dist/
npm run export:data       # Export HTML, JSON, CSV into release-assets/
npm run release:pack      # Build + export all phrasebook files
```

---

## အကြောင်း · ဆော့ဝဲခရာႏ

> ပအိုဝ်ႏပေႏဖုံႏဖေႏနေးကဒါႏခယ်ႏငဝ်းငွါနဝ်ꩻ ခွေသွဥ်း(ခွန်အေးထွန်း) ဖန်ဆင်ꩻလွေꩻဖေႏတွမ်ႏဆော့ဝဲတသာသနယ်သြ။ နမ်းချမ်ꩻသာႏသꩻချမ်ꩻသာႏသွော့ဝင်ꩻပငါပရာꩻ ကားကအဝ်ႏကေꩻဇူꩻတင်ႏငါႏသြ။

## ဆက်သွယ်ရန် (Contact)

- **Email**: [htunofficial9@gmail.com](mailto:htunofficial9@gmail.com)
- **Facebook**: [Facebook Page / Profile](https://www.facebook.com/share/1F6WQShpdN/)

