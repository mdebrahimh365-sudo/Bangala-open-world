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

## v31
- "Make it realistic" প্রম্পট: ৫, ১৩, ২৪, ৩০, ৩১, ৪৩, ৪৫, ৫৯, ৭৮, ৮৭, ৯৩


## v30 (collision fix)
- দেয়াল, দোকান, প্লিন্থ, রেলিং, গাছ ও খুঁটিতে কলিশন; গাড়ি পুরো দৈর্ঘ্যে আটকায়; ক্যামেরা দেয়ালের পেছনে যায় না।

## v31
- বাজার গেট সরানো, মসজিদের ভেতর ও জুতার তাক, পার্কের দেয়াল ও নতুন রাইড, সেটিংস স্ক্রল।

## v32
- রাস্তা, কার্ব, ঘাস, কনট্যাক্ট শ্যাডো, রাস্তার ধারের দৃশ্য, চাকা ঘোরা ও বডি রোল, FPS টিউনিং।

## v33
- আকাশ, মেঘ, কুয়াশা, তারা ও চাঁদ, নদী ও পুকুরের পানি, রাতের আলোর আভা।

## v34
- বৃষ্টি ও ভেজা রাস্তা, বাতাস, মরিচা, দাগ, গাড়ির চকচকে ভাব, শ্বাস, ক্যামেরা।

## v35
- ধোঁয়া, ধুলো, জমা পানি, গাছ, পথচারী, আলোর রং।

## v36
- প্রম্পট 9,12,18,32,37,51,60,65,76,89।

## v37
- প্রম্পট 20,35,41,50,56,57,63,84,85।

## v37
- PC: WASD/Arrow, Shift, Space, E/F, H, P/ক্লিক, C, M, Esc
- Ultra PC গ্রাফিক্স, FPS, ক্লিন ফটো মোড
- ফুচকা-চটপটি ভ্যান, বাজারের রাতের বাতি, শাপলা
- Save Backup / Restore (⚙️)

## v38
- ফোনে রেজোলিউশন, ছায়া, ম্যাটেরিয়াল, লাইট, NPC অপ্টিমাইজ
- PC: মাউস লক (L/রাইট-ক্লিক), স্ক্রল জুম, 1-4, F, V, G, Tab

## v39
- চারটি আলাদা গ্রাফিক্স স্তর, রিলোড ছাড়াই বদলায়; রেজোলিউশন 1.0-এর নিচে নামে না
- ৪GB ফোনে Ultra বাছলে সতর্কবার্তা

## v40
- ইমোট, চোর-পুলিশ, টাকা পাঠানো, টপ স্কোর, হোস্টের আবহাওয়া সিঙ্ক
- স্টান্ট র‍্যাম্প, কুইজ, পেনাল্টি, ফটো ফিল্টার, বেলুনওয়ালা, ঘুড়ি

## v41
- ফ্যাশন স্কয়ার প্লাজা, পুকুর, শহীদ মিনার, LED ভবন, দুর্গ গেট, ঢেউ-বেড়া, ডাইনোসর

## v42
- পুকুরের পানি, ইমোট বার, কয়েন ও গাছ ঠিক করা
- পার্কের টিকিট গার্ড (৳২০), বড় শহীদ মিনার

## v43
- ইমোট বার ও শহীদ মিনারের সিঁড়ি ঠিক করা, পুকুরে আলো, LED লেখা, মিডিয়ামে গতি
