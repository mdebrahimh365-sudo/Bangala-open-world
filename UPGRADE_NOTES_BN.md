# Charfasson 3D – Graphics & Character Upgrade

এই প্যাকেজটি আপনার দেওয়া মূল প্রজেক্টের উপর ভিত্তি করে আপডেট করা হয়েছে।

## কী পরিবর্তন করা হয়েছে
- `player_vehicles.js`: মানব চরিত্রের skin material আরও natural করা হয়েছে; face detail (ears, eyelids, brows, cheek/nose/lip details) যোগ করা হয়েছে; চলার সময় মাথা/উপরের শরীরের সূক্ষ্ম movement যোগ করা হয়েছে।
- `charfasson_single.html`: একই character improvements standalone build-এও sync করা হয়েছে।
- আগের renderer-এর ACES tone mapping, shadow system, procedural sky, Gerstner-style water motion, cube/environment reflection, planar/projective water reflection, PBR/normal/roughness maps এবং graphics quality settings অক্ষত রাখা হয়েছে।

## যাচাই
- `textures.js`, `audio.js`, `map.js`, `player_vehicles.js`, `main.js` — `node --check` সফল।
- `charfasson_single.html`-এর ১৮টি inline script block — `node --check` সফল।
- এটি static syntax validation; browser/device runtime playtest এখানে করা হয়নি।

## গুরুত্বপূর্ণ সীমাবদ্ধতা
চরিত্রগুলো এখনও procedural low-poly mesh ভিত্তিক। এই আপডেটে মুখ ও material detail উন্নত হয়েছে, কিন্তু photorealistic human model, facial rig, motion-captured animation বা full cloth physics যোগ হয়নি। সেগুলোর জন্য আলাদা high-quality 3D character assets/rigs এবং আরও ভারী animation pipeline প্রয়োজন।

## জরুরি Runtime Error Fix (৩১ ডিসেম্বর ২০২৬)
- Bloom EffectComposer-এর জন্য WebGLMultisampleRenderTarget বাদ দিয়ে সাধারণ WebGLRenderTarget ব্যবহার করা হয়েছে, যাতে Three.js r128-এ render target compatibility সমস্যা না হয়।
- Render-এর আগে নতুন/পরিবর্তিত BufferGeometry-তে null attribute পরিষ্কার করা হয়; প্রয়োজনীয় normal/uv attribute অনুপস্থিত থাকলে নিরাপদ fallback যোগ করা হয়।
- এটি `isInterleavedBufferAttribute` null-access ধরনের rendering error কমানোর জন্য defensive fix।
- ব্রাউজারে deploy করার পর বাস্তব Android device-এ পুনরায় পরীক্ষা করা প্রয়োজন।
