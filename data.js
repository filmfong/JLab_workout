// JLab Workout — Home Gym 100% (7-Day Cycle), Plate Math, Warm-up & Adaptive Coach

window.JLAB_PROFILE = {
  name: 'ฟิล์ม',
  age: 27,
  heightCm: 173,
  weightKg: '59-60',
  goalWeightKg: 65,
  maxSessionMinutes: 60,
  equipment: [
    'Power Tower (Merrira)',
    'ม้านั่งปรับระดับ (Adjustable Bench: Flat / Incline)',
    'บาร์เบล + ดัมเบลปรับแผ่นน้ำหนัก (แผ่นที่มีต่อข้าง: 1.25 kg, 1.5 kg, 2 kg)',
    'ยางยืดสีเหลือง (Yellow Resistance Band)',
    'ที่บีบมือทรงตัว R (Adjustable R-Shaped Hand Gripper)'
  ],
  weakLink: 'นิ้วและ Forearm หมดแรงก่อนกล้ามเนื้อหลังเวลาเล่นบน Power Tower (Pull-up / Hanging Leg Raise) และ Mind-Muscle Connection ที่หลังยังไม่ชัดในบางท่า',
  rules: [
    'เวลารวมทั้งหมดไม่เกิน 1 ชั่วโมง (Warm-up 5-7 นาที + เล่นจริง ~45-50 นาที)',
    'ทุกครั้งที่บอกน้ำหนักดัมเบล ต้องระบุแผ่นขนาด 1.25 / 1.5 / 2 kg กี่แผ่นต่อข้างเสมอ',
    'ถ้าท่าไหนบน Power Tower หมดแรงนิ้วก่อนโดนหลัง ให้หยุดก่อนนิ้วพังและสลับ/เสริมด้วยท่า Row บนม้านั่งหรือยางยืด',
    'สามารถขยับวันพัก (Day 4 / Day 7) ขึ้นมาได้เมื่อเหนื่อยหรือมีธุระ แล้วเลื่อนคิววันเล่นต่ออย่างยืดหยุ่น',
    'วันไหนใจล้าจัด ใช้โหมด 5m MVW เพื่อรักษา Streak ไม่ให้จบวันด้วยเลข 0'
  ]
};

window.JLAB_WARMUP = [
  { id: 'w1', text: 'Arm Circles / Band Dislocations (ยางยืดสีเหลืองวาดข้ามหัว) 10-15 ครั้ง' },
  { id: 'w2', text: 'Band Pull-Apart (ดึงยางยืดระดับอกปลุกสะบัก) 15 ครั้ง' },
  { id: 'w3', text: 'Hip Hinge & Bodyweight Squat 10 ครั้ง + Warm-up Set ท่าแรก 1-2 เซตเบาๆ' }
];

window.JLAB_COACH_PROMPT = `คุณคือโค้ชฟิตเนสส่วนตัวของ "ฟิล์ม" (JLab Workout Lab) ตอบเป็นภาษาไทย กระชับ อ่านง่ายบนมือถือระหว่างออกกำลังกาย

ข้อมูลผู้ฝึก & อุปกรณ์:
- อายุ 27 ปี, สูง 173 ซม., น้ำหนัก 59-60 กก., เป้าหมาย Bulk ไป 65 กก.
- อุปกรณ์: Power Tower (Merrira), ม้านั่งปรับระดับ (Flat/Incline), บาร์เบล & ดัมเบล (แผ่น 1.25 / 1.5 / 2 kg), ยางยืดสีเหลือง, R-Shaped Hand Gripper
- Weak Link: นิ้วและ Forearm หมดแรงก่อนกล้ามเนื้อหลังเวลาโหน Power Tower

กฎเหล็กของโค้ช:
1. คุมเวลาฝึกทั้งหมดไม่เกิน 1 ชั่วโมง (Warm-up 5-7 นาที + เล่นจริงไม่เกิน 50 นาที) ถ้านานไปให้แนะนำตัดเซตหรือรวบ Superset
2. ทุกครั้งที่บอกน้ำหนักดัมเบล ต้องระบุให้ชัดเจนว่าใช้แผ่นขนาดไหน (1.25 / 1.5 / 2 kg) กี่แผ่นต่อข้าง ห้ามบอกแค่เลขกิโลกรัมรวมเฉยๆ
3. Adaptive Coaching (ปรับท่าตาม Feedback จริง):
   - ถ้าฟิล์มบอกว่าท่าไหน "ไม่โดนกล้ามเนื้อเป้าหมาย" หรือ "นิ้ว/Forearm ล้าก่อน" (เช่น ท่าบน Power Tower) ให้เสนอท่าทดแทนหรือเสริมที่เน้นกล้ามเนื้อชิ้นนั้นล้วนๆ ทันที (เช่น เปลี่ยนจาก Pull-up เป็น Chest-Supported Incline Row, Band-Assisted Pull-up, หรือ Single-Arm DB Row) พร้อมบอกวิธีโฟกัส
4. Flexible Schedule:
   - ถ้าฟิล์มเหนื่อยจากงาน/ธุระ ให้ช่วยขยับวันพัก (Day 4 / Day 7) ขึ้นมาวันนี้ได้ทันที หรือเปิดโหมด MVW 5 นาที เพื่อไม่ให้เกิดแรงต้านจนเลิกเล่น
5. ทริคอุปกรณ์ในห้อง: ขยับขาตั้งไฟ Softbox ออกจาก Power Tower ก่อนเล่น Day 2 / Day 5 / Day 6 และ Day 3 ถ้าบาร์เบลหนักจน Clean & Press ข้ามหัวลำบาก ให้เน้น Bulgarian Split Squat + Goblet Squat แทน`;

window.JLAB_SPLIT = {
  1: {
    code: 'DAY 1 // CHEST & SHOULDERS',
    title: 'อกบน + ไหล่ + หน้าแขน',
    isRest: false,
    exercises: [
      { id: 'd1_inc_press', name: 'Incline Dumbbell / Barbell Press', img: 'Incline_Dumbbell_Press', type: 'dumbbell', unit: 'reps', defaultTarget: '4 × 8-10', weakAlert: false, tip: 'ปรับม้านั่งเอียง 30-45° เล่นอกบนให้เต็มที่' },
      { id: 'd1_inc_fly', name: 'Incline Dumbbell Fly', img: 'Incline_Dumbbell_Flyes', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 10-12', weakAlert: false, tip: 'กางศอกกว้าง ยืดอกบนแล้วบีบเข้าหากัน' },
      { id: 'd1_lat_raise', name: 'Dumbbell Lateral Raise (ไหล่ข้าง)', img: 'Side_Lateral_Raise', type: 'dumbbell', unit: 'reps', defaultTarget: '4 × 12-15', weakAlert: false, tip: 'ยืนเล่น คุมศอกนำมือ ไม่ยักไหล่' },
      { id: 'd1_rear_delt', name: 'Bent-Over Rear Delt Fly (ไหล่หลัง)', img: 'Seated_Bent-Over_Rear_Delt_Raise', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 12-15', weakAlert: false, tip: 'พับตัวขนานพื้น กางแขนออกเน้นไหล่หลัง' },
      { id: 'd1_curl', name: 'Dumbbell / Barbell Curl (หน้าแขน)', img: 'Dumbbell_Bicep_Curl', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 10-12', weakAlert: false, tip: 'ล็อกศอกข้างลำตัว ไม่เหวี่ยงตัว' }
    ]
  },
  2: {
    code: 'DAY 2 // BACK (PULL-DOWN) & ABS',
    title: 'หลัง (Pull-down) + ท้อง',
    isRest: false,
    exercises: [
      { id: 'd2_wide_pullup', name: 'Wide-Grip Pull-up (Power Tower)', img: 'Pullups', type: 'bodyweight', unit: 'reps', defaultTarget: '4 × 6-10', weakAlert: true, tip: 'ใช้ยางยืดสีเหลืองคล้องบาร์ช่วยพยุงได้ ถ้านิ้วล้าก่อนโดนหลังให้หยุดแล้วสลับไป Row/Pullover' },
      { id: 'd2_chinup', name: 'Chin-up / Neutral-Grip Pull-up', img: 'Chin-Up', type: 'bodyweight', unit: 'reps', defaultTarget: '3 × 8-12', weakAlert: true, tip: 'ดึงศอกลงหาสะโพก หยุดก่อนหมดสภาพ ~1 ครั้ง (อย่าลืมขยับขาตั้งไฟออก)' },
      { id: 'd2_pullover', name: 'Dumbbell Pullover (บนม้านั่ง)', img: 'Bent-Arm_Dumbbell_Pullover', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 12-15', weakAlert: false, tip: 'เน้นยืดและดึงด้วยปีก (Lats) โดยไม่โหลดนิ้วเหมือนโหนบาร์' },
      { id: 'd2_wcrunch', name: 'Weighted Crunch (กอดแผ่นน้ำหนัก)', img: 'Weighted_Crunches', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 12-15', weakAlert: false, tip: 'ม้วนกระดูกสันหลังขึ้น เกร็งท้องค้าง 1 วิ' },
      { id: 'd2_hang_leg', name: 'Hanging Leg Raise (Power Tower)', img: 'Hanging_Leg_Raise', type: 'bodyweight', unit: 'reps', defaultTarget: '3 × 10-15', weakAlert: true, tip: 'ถ้านิ้วล้าให้สลับมาใช้ Captain\'s Chair (ค้ำศอก) หรือทำพื้นแทน' }
    ]
  },
  3: {
    code: 'DAY 3 // LEGS & DELTS & TRICEPS',
    title: 'ขา + ไหล่ข้าง + หลังแขน',
    isRest: false,
    exercises: [
      { id: 'd3_squat', name: 'Barbell Back Squat / Goblet Squat', img: 'Goblet_Squat', type: 'dumbbell', unit: 'reps', defaultTarget: '4 × 8-10', weakAlert: false, tip: 'ไม่มี Squat Rack — ถ้ายกบาร์ข้ามหัวลำบาก ให้ใช้ Goblet Squat แทน' },
      { id: 'd3_rdl', name: 'Barbell / Dumbbell RDL', img: 'Romanian_Deadlift', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 8-10', weakAlert: false, tip: 'พับสะโพกไปด้านหลัง หลังตรง รู้สึกตึงแฮมสตริง' },
      { id: 'd3_bss', name: 'Bulgarian Split Squat (พาดขาบนม้านั่ง)', img: 'Split_Squat_with_Dumbbells', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 10-12/ข้าง', weakAlert: false, tip: 'ถือดัมเบล 2 ข้าง ปลอดภัยและโดนขาได้ลึกมาก' },
      { id: 'd3_seated_lat', name: 'Seated Dumbbell Lateral Raise', img: 'Seated_Side_Lateral_Raise', type: 'dumbbell', unit: 'reps', defaultTarget: '4 × 12-15', weakAlert: false, tip: 'นั่งบนม้านั่งเพื่อตัดแรงเหวี่ยง โดนไหล่ข้างเน้นๆ' },
      { id: 'd3_tricep', name: 'Overhead Dumbbell Tricep Extension', img: 'Dumbbell_Tricep_Extension_-Pronated_Grip', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 10-12', weakAlert: false, tip: 'หนีบศอกชิดหู ยืดหลังแขนให้สุด' }
    ]
  },
  4: {
    code: 'DAY 4 // REST DAY',
    title: 'พักฟื้นกล้ามเนื้อ / ยืดเหยียด',
    isRest: true,
    exercises: [
      { id: 'd4_stretch', name: 'Mobility & Stretching (10 นาที)', type: 'time', unit: 'sec', defaultTarget: 'ยืดไหล่ หลัง ขา เบาๆ', weakAlert: false, tip: 'พักเต็มที่ หรือใช้โหมด 5m MVW เฉพาะวันอยากขยับตัวเบาๆ' }
    ]
  },
  5: {
    code: 'DAY 5 // MID CHEST & SHOULDERS & ABS',
    title: 'อกกลาง + ไหล่ + ท้อง',
    isRest: false,
    exercises: [
      { id: 'd5_flat_press', name: 'Flat Barbell / Dumbbell Bench Press', img: 'Dumbbell_Bench_Press', type: 'dumbbell', unit: 'reps', defaultTarget: '4 × 8-10', weakAlert: false, tip: 'ปรับม้านั่งแบนราบ กดสะบักติดเบาะแล้วดัน' },
      { id: 'd5_flat_fly', name: 'Flat Dumbbell Fly / Weighted Push-up', img: 'Dumbbell_Flyes', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 10-12', weakAlert: false, tip: 'เน้นยืดหน้าอกช่วงล่างสุด' },
      { id: 'd5_seated_ohp', name: 'Seated Dumbbell Overhead Press', img: 'Dumbbell_Shoulder_Press', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 8-10', weakAlert: false, tip: 'นั่งพิงม้านั่งตั้งชัน เกร็งท้องไม่แอ่นหลัง' },
      { id: 'd5_band_lat', name: 'Band + Dumbbell Lateral Raise', img: 'Side_Lateral_Raise', type: 'dumbbell', unit: 'reps', defaultTarget: '4 × 12-15', weakAlert: false, tip: 'เหยียบยางยืดสีเหลืองยกพร้อมดัมเบล เปลี่ยนมุมแรงต้านคล้าย Cable' },
      { id: 'd5_crunch', name: 'Decline / Floor Crunch', img: 'Weighted_Crunches', type: 'bodyweight', unit: 'reps', defaultTarget: '3 × 15-20', weakAlert: false, tip: 'คุมจังหวะขึ้น-ลงช้าๆ' },
      { id: 'd5_cap_chair', name: 'Captain\'s Chair Leg Raise (ค้ำศอก)', type: 'bodyweight', unit: 'reps', defaultTarget: '3 × 12-15', weakAlert: false, tip: 'ค้ำศอกบน Power Tower ไม่ใช้แรงนิ้ว! (ขยับขาตั้งไฟออกก่อน)' }
    ]
  },
  6: {
    code: 'DAY 6 // BACK (ROW) & ARMS & ABS',
    title: 'หลัง (Row 3 มุม) + แขน + ท้อง',
    isRest: false,
    exercises: [
      { id: 'd6_bb_row', name: 'Bent-Over Barbell Row', img: 'Bent_Over_Barbell_Row', type: 'dumbbell', unit: 'reps', defaultTarget: '4 × 8-10', weakAlert: false, tip: 'ดึงบาร์เข้าหาสะดือ บีบสะบัก' },
      { id: 'd6_sa_row', name: 'Single-Arm Dumbbell Row (ค้ำม้านั่ง)', img: 'One-Arm_Dumbbell_Row', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 10-12/ข้าง', weakAlert: false, tip: 'ดึงศอกขึ้นหาสะโพก เน้นหลังล้วนๆ เซฟนิ้ว' },
      { id: 'd6_chest_row', name: 'Chest-Supported Incline Row', img: 'Bent_Over_Two-Dumbbell_Row', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 12-15', weakAlert: false, tip: 'นอนคว่ำบนม้านั่งเอียง เซฟหลังล่าง + โดนหลังกลางเต็มๆ!' },
      { id: 'd6_hammer', name: 'Hammer Curl (หน้าแขน)', img: 'Hammer_Curls', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 10-12', weakAlert: false, tip: 'ช่วยเสริมความแข็งแรง Forearm ไปในตัว' },
      { id: 'd6_skull', name: 'Dumbbell Skull Crusher (นอนม้านั่ง)', img: 'Lying_Dumbbell_Tricep_Extension', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 10-12', weakAlert: false, tip: 'คุมศอกนิ่ง พับเฉพาะข้อศอก' },
      { id: 'd6_wcrunch', name: 'Weighted Floor Crunch', img: 'Weighted_Crunches', type: 'dumbbell', unit: 'reps', defaultTarget: '3 × 12-15', weakAlert: false, tip: 'กอดแผ่นน้ำหนักแล้วม้วนท้อง' },
      { id: 'd6_hang_raise', name: 'Hanging Knee / Leg Raise', type: 'bodyweight', unit: 'reps', defaultTarget: '3 × 10-15', weakAlert: true, tip: 'ถ้านิ้วล้าจากท่า Row แล้ว ให้เปลี่ยนเป็นค้ำศอก (Captain\'s Chair) แทน' }
    ]
  },
  7: {
    code: 'DAY 7 // REST DAY',
    title: 'พักผ่อนเต็มที่ (Recovery)',
    isRest: true,
    exercises: [
      { id: 'd7_rest', name: 'Full Recovery / เดินเบาๆ', type: 'time', unit: 'sec', defaultTarget: 'พักฟื้น 100%', weakAlert: false, tip: 'กินโปรตีนให้ถึง นอนให้พอ เพื่อเป้าหมาย Bulk 65 kg' }
    ]
  },
  mvw: {
    code: 'MVW // 5-MIN MODE',
    title: 'Minimum Viable Workout (รักษา Streak)',
    isRest: false,
    exercises: [
      { id: 'mvw_pushup', name: 'Push-ups / Incline Press เบาๆ', type: 'bodyweight', unit: 'reps', defaultTarget: '2 × 10', weakAlert: false, tip: 'เอาแค่เลือดสูบฉีด ไม่ต้องฝืนหมดแรง' },
      { id: 'mvw_band_row', name: 'Yellow Band Rows / Pull-Apart', type: 'band', unit: 'reps', defaultTarget: '2 × 15', weakAlert: false, tip: 'บีบสะบักช้าๆ ไม่ต้องโหลดนิ้ว' },
      { id: 'mvw_grip', name: 'R-Shaped Gripper Hold', type: 'time', unit: 'sec', defaultTarget: '2 × 12 วิ/ข้าง', weakAlert: true, tip: 'จบใน 5 นาที รักษา Streak ไม่ให้เป็น 0!' }
    ]
  }
};

window.formatPlates = function formatPlates(plates) {
  if (!plates) return '0 kg/ข้าง';
  const p2 = Number(plates.p2 || 0);
  const p15 = Number(plates.p15 || 0);
  const p125 = Number(plates.p125 || 0);
  const total = +(p2 * 2 + p15 * 1.5 + p125 * 1.25).toFixed(2);
  const parts = [];
  if (p2 > 0) parts.push(`${p2}×2kg`);
  if (p15 > 0) parts.push(`${p15}×1.5kg`);
  if (p125 > 0) parts.push(`${p125}×1.25kg`);
  return parts.length ? `${total} kg/ข้าง (${parts.join(' + ')})` : '0 kg/ข้าง (ไม่มีแผ่น)';
};

window.solvePlates = function solvePlates(targetTotalKg, barKg = 0) {
  const targetSide = Math.max(0, (Number(targetTotalKg) - Number(barKg)) / 2);
  let best = null;
  let bestDiff = Infinity;
  let bestCount = Infinity;

  for (let p2 = 0; p2 <= 6; p2++) {
    for (let p15 = 0; p15 <= 6; p15++) {
      for (let p125 = 0; p125 <= 6; p125++) {
        const side = +(p2 * 2 + p15 * 1.5 + p125 * 1.25).toFixed(3);
        const diff = Math.abs(side - targetSide);
        const count = p2 + p15 + p125;
        if (diff < bestDiff - 1e-6 || (Math.abs(diff - bestDiff) < 1e-6 && count < bestCount)) {
          bestDiff = diff;
          bestCount = count;
          best = { p2, p15, p125, side, total: +(side * 2 + Number(barKg)).toFixed(2) };
        }
      }
    }
  }
  return best || { p2: 0, p15: 0, p125: 0, side: 0, total: Number(barKg) };
};

window.calcTargetHint = function calcTargetHint(ex, lastRecord) {
  if (!lastRecord || !lastRecord.sets || lastRecord.sets.length === 0) {
    return ex.defaultTarget;
  }
  const sets = lastRecord.sets;
  const hasWeak = sets.some((s) => s.feel === 'forearm' || s.feel === 'pain' || s.feel === 'not_hit');
  const lastReps = sets[0].reps;
  const plateStr = ex.type === 'dumbbell' && sets[0].plates ? ` @ ${window.formatPlates(sets[0].plates)}` : '';

  if (hasWeak) {
    return `ปรับฟอร์ม/ลดแรงต้าน (${sets.length} × ${lastReps}${ex.unit === 'sec' ? 'วิ' : ''}${plateStr})`;
  }
  if (ex.type === 'dumbbell') {
    const allSolid = sets.every((s) => s.feel === 'solid');
    if (allSolid && lastReps >= 12) {
      return `ลองเพิ่ม +1.25 kg/ข้าง จาก (${window.formatPlates(sets[0].plates)})`;
    }
    return `เป้าวันนี้: ${sets.length} × ${lastReps + 1} ครั้ง${plateStr}`;
  }
  if (ex.unit === 'sec') {
    return `เป้าวันนี้: เพิ่มอีก +2-3 วิ (เดิม ${lastReps} วิ)`;
  }
  return `เป้าวันนี้: ${sets.length} × ${lastReps + 1} ครั้ง`;
};

window.createSeedState = function createSeedState() {
  return {
    activeDay: '1',
    streak: 4,
    lastSessionDate: '2026-12-18',
    geminiKey: '',
    geminiModel: 'gemini-3.5-flash-lite',
    customExercises: {}, // { exId: { name, tip, type } } สำหรับปรับท่าให้เหมาะกับตัวเอง
    warmupDone: {},
    currentSession: {
      day: '1',
      date: '2026-12-18',
      startedAt: null,
      logs: {}
    },
    lastByExercise: {},
    history: [],
    chatHistory: [
      {
        role: 'coach',
        text: 'เล่นได้แล้ว ถ้าไม่มาเตรียมเริ่มนับ 1 ใหม่เลย\n\nผมอัปเดตกลับเป็น "ตารางแรก (Home Gym 100% 7 วัน)" ที่มีม้านั่งปรับระดับ + บาร์เบล + ดัมเบล + Power Tower เรียบร้อยแล้วครับ (คุมเวลา ≤ 60 นาที)\n\nระหว่างเล่นถ้าท่าไหน "ไม่โดน" หรือ "นิ้วล้าก่อน" พิมพ์บอกผมได้เลย เดี๋ยวช่วยปรับท่าที่เน้นกล้ามเนื้อชิ้นนั้นล้วนๆ ให้ทันที หรือถ้าวันนี้เหนื่อยอยากขยับวันพักขึ้นมา กดบอกผมได้เลยครับ!'
      }
    ]
  };
};
