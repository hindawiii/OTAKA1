export type DrawingPhaseId = "lines-forms" | "gesture-structure" | "values-light" | "anime-style";

export type DrawingPromptCategory = "gesture" | "faces" | "hands" | "props" | "hair-clothes";

export interface DrawingLesson {
  id: string;
  phaseId: DrawingPhaseId;
  order: number;
  minutes: number;
  sourceLabel: string;
  titleAr: string;
  titleEn: string;
  goalAr: string;
  goalEn: string;
  stepsAr: string[];
  stepsEn: string[];
  mistakeAr: string;
  mistakeEn: string;
  drillPromptAr: string;
  drillPromptEn: string;
  recommendedSec: number;
}

export interface DrawingPhase {
  id: DrawingPhaseId;
  order: number;
  methodTag: string;
  accentKey: "purple" | "coral" | "sky" | "gold";
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
}

export interface DrawingTimerPreset {
  id: string;
  seconds: number;
  labelAr: string;
  labelEn: string;
  focusAr: string;
  focusEn: string;
}

export interface DrawingClassStep {
  seconds: number;
  count: number;
  labelAr: string;
  labelEn: string;
}

export interface DrawingSubjectPrompt {
  id: string;
  category: DrawingPromptCategory;
  titleAr: string;
  titleEn: string;
  cueAr: string;
  cueEn: string;
}

export const DRAWING_PHASES: readonly DrawingPhase[] = [
  {
    id: "lines-forms",
    order: 1,
    methodTag: "Drawabox",
    accentKey: "sky",
    titleAr: "الخط والأشكال الأساسية",
    titleEn: "Lines & Core Forms",
    subtitleAr: "ثقة الضربة، التخطيط الوهمي، والمنظور البسيط",
    subtitleEn: "Confident strokes, ghosting, and simple perspective",
  },
  {
    id: "gesture-structure",
    order: 2,
    methodTag: "Proko",
    accentKey: "coral",
    titleAr: "الإيماءة وبنية الجسم",
    titleEn: "Gesture & Structure",
    subtitleAr: "خط الحركة، الكتل ثلاثية الأبعاد، ونسب الرأس واليد",
    subtitleEn: "Line of action, 3D masses, head and hand ratios",
  },
  {
    id: "values-light",
    order: 3,
    methodTag: "Ctrl+Paint",
    accentKey: "gold",
    titleAr: "الضوء والقيم الرقمية",
    titleEn: "Values & Digital Light",
    subtitleAr: "تبسيط الظل والنور، الحواف، وترتيب الطبقات",
    subtitleEn: "Light-shadow separation, edge control, and layers",
  },
  {
    id: "anime-style",
    order: 4,
    methodTag: "Anime Craft",
    accentKey: "purple",
    titleAr: "أسلوب الأنمي والشخصيات",
    titleEn: "Anime & Character Style",
    subtitleAr: "العيون، خُصل الشعر، تظليل السيل، ووضعيات الأكشن",
    subtitleEn: "Eyes, hair clumps, cel shading, and dynamic poses",
  },
];

export const DRAWING_LESSONS: readonly DrawingLesson[] = [
  // Phase 1: Lines & Core Forms (Drawabox)
  {
    id: "dr-lines-shoulder",
    phaseId: "lines-forms",
    order: 1,
    minutes: 10,
    sourceLabel: "Drawabox",
    titleAr: "خطوط واثقة من الكتف",
    titleEn: "Confident Shoulder Lines",
    goalAr: "رسم خطوط مستقيمة بضربة واحدة سلسة بدلاً من التقطيع بالمعصم.",
    goalEn: "Draw straight lines in one fluid stroke instead of wrist scratching.",
    stepsAr: [
      "ضع نقطتين متباعدتين على الورقة أو اللوحة.",
      "أرحِ المعصم وحرّك الذراع بالكامل من مفصل الكتف.",
      "نفّذ الضربة بسرعة معتدلة وبخط واحد دون إعادة التصحيح.",
    ],
    stepsEn: [
      "Plot two separated dots on the page or canvas.",
      "Lock your wrist and pivot the full arm from your shoulder.",
      "Execute one brisk, steady stroke without redrawing mistakes.",
    ],
    mistakeAr: "التوقف ببطء أو رسم خط متعرج عبر خطوط قصيرة متكررة (chicken scratching).",
    mistakeEn: "Moving too slowly or patching lines with short hairy strokes.",
    drillPromptAr: "املأ نصف صفحة بصفوف خطوط مستقيمة متوازية بين نقطتين.",
    drillPromptEn: "Fill half a page with clean point-to-point parallel straight lines.",
    recommendedSec: 120,
  },
  {
    id: "dr-ghosting-ellipses",
    phaseId: "lines-forms",
    order: 2,
    minutes: 12,
    sourceLabel: "Drawabox",
    titleAr: "التخطيط الوهمي والأهليلجات",
    titleEn: "Ghosting & Ellipses",
    goalAr: "بناء دقة الدوائر والأسطوانات عبر حركة تجريبية في الهواء أولاً.",
    goalEn: "Improve ellipse accuracy by rehearsing the motion above the page first.",
    stepsAr: [
      "ارسم إطاراً أفقياً رقيقاً لتحديد حدود كل أهليلج.",
      "مرّر القلم فوق المسار 4–5 مرات دون لمس السطح.",
      "المس السطح ومرّر مرتين متتاليتين بثقة على نفس المسار.",
    ],
    stepsEn: [
      "Draw a light horizontal plane to frame each ellipse.",
      "Ghost the motion 4–5 times hovering just above the surface.",
      "Touch down and pass through the ellipse twice with smooth speed.",
    ],
    mistakeAr: "رسم شكل مدبب الطرفين أو التردد في منتصف الانحناء.",
    mistakeEn: "Pointed corners or hesitating halfway through the curve.",
    drillPromptAr: "ارسم جدولاً من 12 أهليلجاً متلامساً بزوايا ميل متدرجة.",
    drillPromptEn: "Draw a grid of 12 touching ellipses at shifting tilt angles.",
    recommendedSec: 120,
  },
  {
    id: "dr-boxes-perspective",
    phaseId: "lines-forms",
    order: 3,
    minutes: 15,
    sourceLabel: "Drawabox",
    titleAr: "الصناديق والمنظور الأساسي",
    titleEn: "Boxes & Core Perspective",
    goalAr: "التفكير في كل جسم كحجم ثلاثي الأبعاد يدور في الفراغ.",
    goalEn: "Think of every object as a 3D volume rotating in space.",
    stepsAr: [
      "ارسم حرف Y ثلاثي الأضلاع بزاوية منفرجة لتحديد الزاوية الأقرب.",
      "اجعل الخطوط المتوازية تتقارب تدريجياً نحو نقطة تلاشٍ بعيدة.",
      "ارسم الأضلاع الخلفية بخط أخف لاختبار تماسك الصندوق.",
    ],
    stepsEn: [
      "Start with a shallow Y-shape to mark the nearest corner.",
      "Angle parallel edges so they subtly converge toward distant vanishing points.",
      "Sketch the hidden back edges lightly to check solid volume.",
    ],
    mistakeAr: "تباعد الخطوط المتوازية بدلاً من تقاربها نحو الأفق.",
    mistakeEn: "Letting parallel edges diverge instead of converging backward.",
    drillPromptAr: "ارسم 6 صناديق بزوايا دوران مختلفة (علوية وجانبية وسفلية).",
    drillPromptEn: "Sketch 6 rotated boxes from high, eye-level, and low views.",
    recommendedSec: 300,
  },
  {
    id: "dr-50-percent-rule",
    phaseId: "lines-forms",
    order: 4,
    minutes: 10,
    sourceLabel: "Drawabox",
    titleAr: "قاعدة الـ 50% للمتعة والاستمرارية",
    titleEn: "The 50% Fun Rule",
    goalAr: "تجنب الإرهاق الفني عبر تقسيم وقتك بين التمارين والرسم الحر.",
    goalEn: "Prevent burnout by splitting drawing time between drills and play.",
    stepsAr: [
      "خصّص أول نصف من جلستك للتمارين الهندسية والأساسيات.",
      "في النصف الثاني ارسم ما تحب بحرية (شخصية أنمي، سلاح، مشهد).",
      "لا تحكم على جودة رسمة المتعة؛ هدفها الوحيد إحياء الشغف.",
    ],
    stepsEn: [
      "Spend the first half of your session on structured fundamentals.",
      "Spend the second half drawing purely what excites you.",
      "Skip self-critique during fun sketches; consistency beats perfection.",
    ],
    mistakeAr: "قضاء 100% من الوقت في تمارين مملة حتى تنقطع عن الرسم.",
    mistakeEn: "Grinding 100% dry exercises until motivation burns out.",
    drillPromptAr: "ارسم عنصراً واحداً من أنمي مفضّل لك بحرية تامة دون مسّاحة.",
    drillPromptEn: "Freestyle-sketch one favorite anime prop or character with no eraser.",
    recommendedSec: 300,
  },

  // Phase 2: Gesture & Structure (Proko)
  {
    id: "dr-line-of-action",
    phaseId: "gesture-structure",
    order: 1,
    minutes: 10,
    sourceLabel: "Proko",
    titleAr: "خط الحركة وإيقاع الجسد",
    titleEn: "Line of Action & Rhythm",
    goalAr: "التقاط روح الوضعية وطاقتها في أقل من 30 ثانية قبل أي تفاصيل.",
    goalEn: "Capture a pose's energy and sweep in 30 seconds before detailing.",
    stepsAr: [
      "ابحث عن أطول انحناء رئيسي يمتد من الرأس حتى القدم الحاملة للوزن.",
      "استخدم خطوط C و S بسيطة وتجنّب الخطوط المستقيمة المتصلبة.",
      "اربط الكتفين والورك بخطين متعاكسين لإظهار التوازن (Contrapposto).",
    ],
    stepsEn: [
      "Find the longest sweeping curve from head to weight-bearing foot.",
      "Use rhythmic C- and S-curves instead of stiff straight sticks.",
      "Tilt shoulders against hips to express natural weight shift.",
    ],
    mistakeAr: "البدء برسم المحيط الخارجي وتفاصيل الملابس قبل الإيقاع الداخلي.",
    mistakeEn: "Tracing contour outlines and clothes before the inner flow.",
    drillPromptAr: "نفّذ 5 رسوم إيماءة سريعة مدة كل منها 30 ثانية.",
    drillPromptEn: "Complete 5 rapid 30-second gesture sweeps focusing on flow.",
    recommendedSec: 30,
  },
  {
    id: "dr-bean-torso",
    phaseId: "gesture-structure",
    order: 2,
    minutes: 12,
    sourceLabel: "Proko",
    titleAr: "تبسيط الجذع بشكل الفاصوليا",
    titleEn: "The Bean Torso Mass",
    goalAr: "تمثيل التواء وميلان الصدر والحوض بكتلتين مرنتين مترابطتين.",
    goalEn: "Represent ribcage and pelvis tilt as two connected soft masses.",
    stepsAr: [
      "ارسم بيضاوياً للقفص الصدري وآخر أصغر قليلاً للحوض.",
      "لاحظ منطقة الضغط والانشداد على جانبي الخصر.",
      "ارسم خط المنتصف الأمامي لتحديد اتجاه دوران الجسم.",
    ],
    stepsEn: [
      "Draw an oval for the ribcage and a slightly shorter one for the pelvis.",
      "Mark the pinch side versus the stretch side along the waist.",
      "Run a centerline down the front to lock torso twist.",
    ],
    mistakeAr: "إبقاء القفص والحوض في نفس المستوى الأفقي المتصلب.",
    mistakeEn: "Stacking ribcage and pelvis flat and symmetrical like a box.",
    drillPromptAr: "ارسم 6 جذوع ملتوية أو منحنية للأمام والخلف والجنب.",
    drillPromptEn: "Sketch 6 twisted, leaning, and arched bean torsos.",
    recommendedSec: 60,
  },
  {
    id: "dr-loomis-head",
    phaseId: "gesture-structure",
    order: 3,
    minutes: 15,
    sourceLabel: "Proko",
    titleAr: "بناء الرأس بطريقة لوميس",
    titleEn: "Loomis Head Construction",
    goalAr: "وضع العينين والأنف والفم بمنظور صحيح من أي زاوية.",
    goalEn: "Place facial features accurately from any head tilt or turn.",
    stepsAr: [
      "ارسم كرة واقطع جانبيها بدائرتين مفلطحتين تمثلان الصدغين.",
      "قسّم الوجه إلى 3 أثلاث متساوية: الجبهة، الأنف، والذقن.",
      "علّق الفك بخط لطيف يبدأ من منتصف جانب الكرة.",
    ],
    stepsEn: [
      "Draw a sphere and slice flat oval planes off both sides.",
      "Divide the front centerline into thirds: brow, nose base, and chin.",
      "Drop the jawline cleanly from the center of the side plane.",
    ],
    mistakeAr: "وضع العينين على خط مستقيم رغم أن الرأس ينظر لأعلى أو لأسفل.",
    mistakeEn: "Keeping eyes flat horizontally when the head tilts up or down.",
    drillPromptAr: "ابنِ 4 رؤوس تنظر لليسار، اليمين، الأعلى، والأسفل.",
    drillPromptEn: "Construct 4 Loomis heads looking left, right, up, and down.",
    recommendedSec: 120,
  },
  {
    id: "dr-hands-simplified",
    phaseId: "gesture-structure",
    order: 4,
    minutes: 15,
    sourceLabel: "Proko",
    titleAr: "تبسيط اليدين ككتل",
    titleEn: "Simplified Block Hands",
    goalAr: "التغلب على رهبة رسم اليد بتحويل الكف إلى صندوق مسطح والأصابع لأسطوانات.",
    goalEn: "Demystify hands by reducing the palm to a box and fingers to tubes.",
    stepsAr: [
      "ارسم الكف كصندوق مفلطح يضيق قليلاً عند الرسغ.",
      "أضف إسفين الإبهام ككتلة مثلثة مستقلة من جانب الصندوق.",
      "اجمع الأصابع أولاً كـ«قفاز» ثم قسّمها عند الحاجة.",
    ],
    stepsEn: [
      "Block the palm as a thin box tapering slightly toward the wrist.",
      "Attach the thumb as an independent wedge on the side.",
      "Group fingers as a mitten silhouette before separating digits.",
    ],
    mistakeAr: "رسم كل إصبع بنفس الطول أو فصلها بعشوائية قبل رسم الكف.",
    mistakeEn: "Drawing equal-length fingers before anchoring the palm volume.",
    drillPromptAr: "ارسم يدك غير المهيمنة في 3 وضعيات مختلفة خلال دقيقتين لكل وضعية.",
    drillPromptEn: "Sketch your non-dominant hand in 3 poses for 2 minutes each.",
    recommendedSec: 120,
  },

  // Phase 3: Values & Digital Light (Ctrl+Paint)
  {
    id: "dr-three-values",
    phaseId: "values-light",
    order: 1,
    minutes: 12,
    sourceLabel: "Ctrl+Paint",
    titleAr: "تبسيط المشهد إلى 3 قيم فقط",
    titleEn: "3-Value Thumbnailing",
    goalAr: "بناء قراءة بصرية واضحة للرسمة بالأبيض والرمادي والأسود قبل التلوين.",
    goalEn: "Lock clear visual readability with black, gray, and white first.",
    stepsAr: [
      "أنشئ مربعاً صغيراً بحجم الطابع واختر 3 درجات رمادية فقط.",
      "اضغط عينيك أمام المرجع لدمج التفاصيل في كتلتين: ضوء وظل.",
      "تأكد أن التكوين واضح حتى عند تصغير الشاشة.",
    ],
    stepsEn: [
      "Work in a tiny thumbnail using strictly 3 gray values.",
      "Squint at your reference to merge clutter into light vs shadow groups.",
      "Verify the silhouette still reads cleanly when zoomed way out.",
    ],
    mistakeAr: "البدء بالتلوين الكامل وتنعيم التدرجات قبل حسم التباين.",
    mistakeEn: "Jumping into color and soft blending before proving value contrast.",
    drillPromptAr: "ارسم 3 مصغّرات (Thumbnails) لنفس الشخصية بإضاءات مختلفة.",
    drillPromptEn: "Paint 3 quick 3-value thumbnails testing different lighting angles.",
    recommendedSec: 120,
  },
  {
    id: "dr-core-shadow",
    phaseId: "values-light",
    order: 2,
    minutes: 15,
    sourceLabel: "Ctrl+Paint",
    titleAr: "الظل الأساسي والضوء المنعكس",
    titleEn: "Core Shadow & Bounce Light",
    goalAr: "إعطاء الكرة والأجسام عمقاً حقيقياً دون تحويل الظل إلى طين داكن.",
    goalEn: "Give spheres and forms convincing depth without muddy shadows.",
    stepsAr: [
      "حدّد اتجاه مصدر الضوء الرئيسي بسهم واضح في زاوية اللوحة.",
      "افصل منطقة النور عن منطقة الظل بخط الحافة (Terminator).",
      "حافظ على ألا يصبح الضوء المنعكس داخل الظل أفتح من أغمق جزء مضاء.",
    ],
    stepsEn: [
      "Mark the key light direction with one clear arrow in the corner.",
      "Separate lit and shadowed sides along the form terminator line.",
      "Keep bounce light darker than the darkest halftone on the lit side.",
    ],
    mistakeAr: "تفتيح الظل المنعكس أكثر من اللازم حتى تنهار الكتلة.",
    mistakeEn: "Making reflected bounce light brighter than the lit halftones.",
    drillPromptAr: "ظلّل كرة وأسطوانة وصندوقاً تحت مصدر ضوء علوي جانبي واحد.",
    drillPromptEn: "Shade a sphere, cylinder, and box under one side-top light.",
    recommendedSec: 300,
  },
  {
    id: "dr-edge-control",
    phaseId: "values-light",
    order: 3,
    minutes: 12,
    sourceLabel: "Ctrl+Paint",
    titleAr: "التحكم في الحواف الحادة والناعمة",
    titleEn: "Hard, Soft & Lost Edges",
    goalAr: "توجيه عين المشاهد باستخدام تباين الحواف بدلاً من الفرشاة الناعمة في كل مكان.",
    goalEn: "Guide viewer focus using deliberate edge contrast instead of soft mush.",
    stepsAr: [
      "استخدم حواف حادة للظلال الساقطة والملامح الرئيسية.",
      "استخدم حواف ناعمة للمنحنيات الواسعة مثل الخدين والأسطوانات.",
      "اخفِ الحواف (Lost Edge) عندما تتساوى قيمة الجسم مع الخلفية.",
    ],
    stepsEn: [
      "Use hard edges on cast shadows and crisp focal landmarks.",
      "Use soft edges across broad turning planes like cheeks and cylinders.",
      "Lose the edge whenever foreground and background values match.",
    ],
    mistakeAr: "تظليل الرسمة كلها بفرشاة Airbrush ناعمة تعطي ملمساً بلاستيكياً.",
    mistakeEn: "Airbrushing everything soft until the artwork looks plasticky.",
    drillPromptAr: "طبّق حافة حادة وأخرى ناعمة على قطعة قماش أو خصلة شعر.",
    drillPromptEn: "Render a cloth fold mixing crisp cast shadows and soft turns.",
    recommendedSec: 120,
  },
  {
    id: "dr-layers-workflow",
    phaseId: "values-light",
    order: 4,
    minutes: 10,
    sourceLabel: "Ctrl+Paint",
    titleAr: "ترتيب الطبقات بذكاء",
    titleEn: "Clean Layer Workflow",
    goalAr: "توفير وقت التعديل عبر فصل الخطوط عن الألوان المسطحة والظل والنور.",
    goalEn: "Speed up edits by separating linework, flats, shadows, and rim light.",
    stepsAr: [
      "طبقة Lineart في الأعلى، وتحتها طبقة Flats للألوان الأساسية.",
      "طبقة Clipping بوضع Multiply للظلال الموحّدة.",
      "طبقة Screen أو Add خفيفة للمعان العين وضوء الحافة فقط.",
    ],
    stepsEn: [
      "Keep Lineart on top and clean flat colors immediately below.",
      "Clip a Multiply layer to flats for unified, non-destructive shadows.",
      "Reserve Screen/Add sparingly for eye highlights and rim lighting.",
    ],
    mistakeAr: "الرسم على طبقة واحدة عشوائية أو الإفراط في مؤثرات التوهج.",
    mistakeEn: "Merging everything too early or spamming glowing bloom layers.",
    drillPromptAr: "ارسم شارة أو رأس شخصية بسيطة باستخدام 4 طبقات منظمة فقط.",
    drillPromptEn: "Color a simple bust using strictly 4 cleanly named layers.",
    recommendedSec: 300,
  },

  // Phase 4: Anime & Character Style
  {
    id: "dr-anime-eyes",
    phaseId: "anime-style",
    order: 1,
    minutes: 12,
    sourceLabel: "Anime Craft",
    titleAr: "عيون الأنمي وتعابير الوجه",
    titleEn: "Anime Eyes & Expressions",
    goalAr: "إيصال المشاعر بتغيير ميل الحواجب وسماكة الجفن العلوي لا حجم العين فقط.",
    goalEn: "Convey emotion via brow tilt and upper lid tension, not just eye size.",
    stepsAr: [
      "ارسم الخط العلوي للرموش بسماكة متدرجة لتحديد شكل الشخصية.",
      "اترك مسافة عين واحدة تقريباً بين العينين لتجنب عدم التوازن.",
      "حرّك الحاجبين وزاوية الفم معاً لإنتاج 4 مشاعر واضحة.",
    ],
    stepsEn: [
      "Shape the thicker upper lash arc to define character personality.",
      "Leave roughly one eye-width spacing between both eyes.",
      "Shift brows, eyelids, and mouth corners together for clear emotion.",
    ],
    mistakeAr: "رسم العين بتفاصيل معقدة مع تجاهل تموضع العين الثانية في المنظور.",
    mistakeEn: "Over-rendering one eye while misaligning the second eye.",
    drillPromptAr: "ارسم نفس الشخصية بـ 4 تعابير: هادئ، غاضب، متفاجئ، ومبتسم.",
    drillPromptEn: "Draw the same head in 4 moods: calm, angry, shocked, smiling.",
    recommendedSec: 120,
  },
  {
    id: "dr-hair-clumps",
    phaseId: "anime-style",
    order: 2,
    minutes: 14,
    sourceLabel: "Anime Craft",
    titleAr: "رسم الشعر كخُصل وكتل",
    titleEn: "Hair Clumps & Silhouette",
    goalAr: "إعطاء الشعر حجماً انسيابياً برسم كتل متدفقة من تاج الرأس لا خطوط متفرقة.",
    goalEn: "Give hair lively volume by designing grouped clumps from the crown.",
    stepsAr: [
      "حدّد نقطة تفرّع الشعر (Crown) أعلى الجمجمة أولاً.",
      "ارسم 3 أحجام من الخُصل: كبيرة للكتلة، متوسطة للحركة، وصغيرة للانفلات.",
      "اترك فراغاً طفيفاً بين الشعر والجمجمة لإبراز الكثافة.",
    ],
    stepsEn: [
      "Anchor the hair crown point on the skull before drawing bangs.",
      "Group shapes into big, medium, and small flowing ribbons.",
      "Float the outer silhouette slightly above the skull for volume.",
    ],
    mistakeAr: "رسم مئات الخطوط الرفيعة المنفصلة بدلاً من أشكال متماسكة.",
    mistakeEn: "Drawing dozens of individual noodles instead of grouped ribbons.",
    drillPromptAr: "صمّم 3 تسريحات أنمي مختلفة انطلاقاً من نفس كرة الرأس.",
    drillPromptEn: "Design 3 distinct anime silhouettes over the same head base.",
    recommendedSec: 120,
  },
  {
    id: "dr-cel-shading",
    phaseId: "anime-style",
    order: 3,
    minutes: 15,
    sourceLabel: "Anime Craft",
    titleAr: "تظليل الأنمي الحاد (Cel Shading)",
    titleEn: "Crisp Anime Cel Shading",
    goalAr: "إتقان أشكال الظلال الحادة النظيفة مع لمسة دافئة أو باردة متزنة.",
    goalEn: "Master crisp graphic shadow shapes paired with balanced hue shifts.",
    stepsAr: [
      "اختر لون ظل يميل قليلاً نحو البنفسجي أو الأزرق البارد (ليس رمادياً باهتاً).",
      "استخدم أشكال ظل نظيفة تحترم بنية الأنف والذقن والرقبة.",
      "أضف تدرجاً ناعماً جداً أو ضوء حافة فقط لتعزيز نقطة التركيز.",
    ],
    stepsEn: [
      "Shift shadow hue slightly cool (violet/blue) instead of dull gray.",
      "Carve clean graphic shadow shapes following nose, chin, and neck planes.",
      "Add one subtle soft gradient or rim light to pull focus.",
    ],
    mistakeAr: "اختيار ظل أسود شفاف باهت يجعل الألوان تبدو متسخة.",
    mistakeEn: "Shading with pure black opacity so colors turn muddy.",
    drillPromptAr: "ظلّل وجهاً نصف جانبي بلونين فقط: أساسي + ظل ملوّن حاد.",
    drillPromptEn: "Cel-shade a 3/4 portrait with one flat tone and one cool shadow.",
    recommendedSec: 300,
  },
  {
    id: "dr-dynamic-pose",
    phaseId: "anime-style",
    order: 4,
    minutes: 18,
    sourceLabel: "Anime Craft",
    titleAr: "وضعية أكشن ديناميكية",
    titleEn: "Dynamic Action Framing",
    goalAr: "دمج الإيماءة والصناديق والمنظور في وضعية أنمي قوية مقروءة.",
    goalEn: "Combine gesture, boxes, and foreshortening into one readable action pose.",
    stepsAr: [
      "ابدأ بخط حركة مائل بزاوية حادة لإعطاء إحساس بالاندفاع.",
      "كبّر اليد أو القدم الأقرب للكاميرا (Foreshortening) وأبقِ الخلفية أصغر.",
      "استعن بتطاير الشعر والوشاح أو الملابس لتأكيد اتجاه الرياح والحركة.",
    ],
    stepsEn: [
      "Open with a diagonal line of action to generate instant momentum.",
      "Push the nearest limb larger with simple overlapping tubes.",
      "Echo the direction of movement through flying hair and cloth trails.",
    ],
    mistakeAr: "جعل الذراعين والساقين في نفس المستوى المسطح دون تداخل أمامي/خلفي.",
    mistakeEn: "Flattening every limb on the same plane with zero overlap.",
    drillPromptAr: "ارسم اسكتش وضعية قفز أو هجوم سريعة من خط الحركة ثم الكتل ثم الشعر.",
    drillPromptEn: "Sketch a leaping pose: gesture sweep, overlapping boxes, then hair flow.",
    recommendedSec: 300,
  },
];

export const DRAWING_TIMER_PRESETS: readonly DrawingTimerPreset[] = [
  {
    id: "t-30s",
    seconds: 30,
    labelAr: "30ث",
    labelEn: "30s",
    focusAr: "إيماءة فورية وخط حركة",
    focusEn: "Instant gesture sweep",
  },
  {
    id: "t-60s",
    seconds: 60,
    labelAr: "1د",
    labelEn: "1m",
    focusAr: "كتل الجذع والأطراف",
    focusEn: "Torso & limb masses",
  },
  {
    id: "t-120s",
    seconds: 120,
    labelAr: "2د",
    labelEn: "2m",
    focusAr: "نسب وتوازن البنية",
    focusEn: "Structure & balance",
  },
  {
    id: "t-300s",
    seconds: 300,
    labelAr: "5د",
    labelEn: "5m",
    focusAr: "ظل ونور وتفاصيل مركزة",
    focusEn: "Light, shadow & key details",
  },
];

// Inspired by Line of Action / Quickposes progressive class warm-up (12.5 minutes total)
export const DRAWING_CLASS_SEQUENCE: readonly DrawingClassStep[] = [
  {
    seconds: 30,
    count: 5,
    labelAr: "إحماء الإيماءة",
    labelEn: "Gesture warm-up",
  },
  {
    seconds: 60,
    count: 3,
    labelAr: "كتل الجذع والتوازن",
    labelEn: "Torso mass & weight",
  },
  {
    seconds: 120,
    count: 2,
    labelAr: "بنية وتفاصيل رئيسية",
    labelEn: "Structure & rhythm",
  },
  {
    seconds: 300,
    count: 1,
    labelAr: "دراسة مركّزة أخيرة",
    labelEn: "Focused closing study",
  },
];

export const DRAWING_SUBJECT_PROMPTS: readonly DrawingSubjectPrompt[] = [
  {
    id: "p-leap",
    category: "gesture",
    titleAr: "وضعية قفزة مائلة",
    titleEn: "Diagonal mid-air leap",
    cueAr: "ابدأ بانحناء واحد من الرأس للقدم الخلفية.",
    cueEn: "Start with one sweeping arc from head to trailing foot.",
  },
  {
    id: "p-contra",
    category: "gesture",
    titleAr: "وقفة استرخاء متوازنة",
    titleEn: "Contrapposto standing rest",
    cueAr: "عاكس ميل الكتفين مع ميل الورك لإظهار الوزن.",
    cueEn: "Tilt shoulders opposite the hips to show shifted weight.",
  },
  {
    id: "p-sprint",
    category: "gesture",
    titleAr: "انطلاقة جري أمامية",
    titleEn: "Forward sprinting launch",
    cueAr: "ادفع الجذع للأمام وأظهر تداخل الركبة والذراع.",
    cueEn: "Drive the torso forward and overlap knee with swinging arm.",
  },
  {
    id: "p-gaze-up",
    category: "faces",
    titleAr: "وجه ينظر لأعلى (3/4)",
    titleEn: "3/4 head looking upward",
    cueAr: "احنِ خط العينين للأعلى وأظهر أسفل الذقن والأنف.",
    cueEn: "Curve the brow line upward and reveal the underside of the jaw.",
  },
  {
    id: "p-determined",
    category: "faces",
    titleAr: "نظرة عزيمة وغضب هادئ",
    titleEn: "Focused, determined gaze",
    cueAr: "اخفض الحاجبين باتجاه الجسر وشد الجفن السفلي قليلاً.",
    cueEn: "Angle brows inward and slightly tense the lower lid.",
  },
  {
    id: "p-surprise",
    category: "faces",
    titleAr: "تعبير دهشة سريعة",
    titleEn: "Sudden surprised expression",
    cueAr: "ارفع الحاجبين وافتح شكل العين مع فم رأسي صغير.",
    cueEn: "Lift the brows high and pair wide eyes with a vertical mouth.",
  },
  {
    id: "p-hand-grip",
    category: "hands",
    titleAr: "يد تمسك مقبضاً أو قلماً",
    titleEn: "Hand gripping a handle",
    cueAr: "ارسم الصندوق أولاً ثم التفاف الأصابع حول الأسطوانة.",
    cueEn: "Block the palm first, then wrap tube fingers around the shaft.",
  },
  {
    id: "p-hand-open",
    category: "hands",
    titleAr: "كف مفتوحة باتجاه الكاميرا",
    titleEn: "Open palm reaching out",
    cueAr: "تدرّج بأحجام المفاصل وركز على إسفين الإبهام.",
    cueEn: "Taper digit segments and anchor the thumb wedge solidly.",
  },
  {
    id: "p-prop-sword",
    category: "props",
    titleAr: "سيف أو عصا بمنظور مائل",
    titleEn: "Blade or staff in perspective",
    cueAr: "حافظ على محور مستقيم واحد من المقبض حتى الرأس.",
    cueEn: "Lock one single centerline axis from hilt to tip.",
  },
  {
    id: "p-prop-boxes",
    category: "props",
    titleAr: "مجموعة صناديق متراكمة",
    titleEn: "Stacked crates study",
    cueAr: "اختبر تقارب كل الأضلاع المتوازية نحو نفس الأفق.",
    cueEn: "Verify parallel edges converge cleanly toward the horizon.",
  },
  {
    id: "p-hair-wind",
    category: "hair-clothes",
    titleAr: "شعر ووشاح في مهب الريح",
    titleEn: "Hair & scarf in strong wind",
    cueAr: "جمّع الخُصل في 3 كتل أساسية متدفقة في اتجاه واحد.",
    cueEn: "Group ribbons into 3 unified masses flowing with the wind.",
  },
  {
    id: "p-sleeve-fold",
    category: "hair-clothes",
    titleAr: "طيات كم منحني عند الكوع",
    titleEn: "Bent elbow sleeve folds",
    cueAr: "ركّز الطيات الحادة في جهة الضغط وأبقِ الخارجية مشدودة.",
    cueEn: "Cluster folds on the pinch side and keep the outer edge taut.",
  },
];

export function getLessonsByPhase(phaseId: DrawingPhaseId): DrawingLesson[] {
  return DRAWING_LESSONS.filter((lesson) => lesson.phaseId === phaseId).sort(
    (a, b) => a.order - b.order,
  );
}

export function getDrawingLessonById(lessonId: string): DrawingLesson | undefined {
  return DRAWING_LESSONS.find((lesson) => lesson.id === lessonId);
}

export function getClassModeTotalSeconds(): number {
  return DRAWING_CLASS_SEQUENCE.reduce((sum, step) => sum + step.seconds * step.count, 0);
}
