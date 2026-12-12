/* Skillo: the app's data, in one place.
   The Firebase config, the gradients, the seed services, the seed courses,
   the seed reviews and the two string tables (English and Arabic). */
const FIREBASE={apiKey:"AIzaSyDdQBoyvt5VNpIFE9Tubsu_JBHCbrcoBJU",authDomain:"skillo-2ac36.firebaseapp.com",projectId:"skillo-2ac36",storageBucket:"skillo-2ac36.firebasestorage.app",messagingSenderId:"269814474897",appId:"1:269814474897:web:efbc34f20ceb2cdf803730"};
const G=["linear-gradient(135deg,#1d6fe0,#1aa0bf)","linear-gradient(135deg,#2f6ea8,#e8c84a)","linear-gradient(135deg,#8e44ad,#e8449a)","linear-gradient(135deg,#e67e22,#f5a623)","linear-gradient(135deg,#17a589,#2ecc71)","linear-gradient(135deg,#0b3a45,#2ecc71)"];
const S=(id,label,g,cat,en,ar,sen,sar,price,rating,count,den,dar)=>({id,label,g,cat,title:{en,ar},seller:{en:sen,ar:sar},price,rating,count,desc:{en:den,ar:dar},status:"approved",kind:"service"});
const SEED=[
S("cpp","C++",0,"lessons","C++ from zero to loops & functions","C++ من الصفر حتى الحلقات والدوال","Ahmed Samir","أحمد سمير",80,4.9,23,"Four one-hour sessions: syntax, conditions, loops, functions and arrays, with weekly practice problems.","أربع جلسات مدة كل منها ساعة: الصياغة والشروط والحلقات والدوال والمصفوفات مع تمارين أسبوعية."),
S("python","Python",1,"lessons","Python basics for exams","أساسيات بايثون للامتحانات","Karim Khaled","كريم خالد",70,4.8,17,"Fast review of Python basics with past exam questions solved step by step.","مراجعة سريعة لأساسيات بايثون مع حل أسئلة امتحانات سابقة خطوة بخطوة."),
S("design","Design",2,"design","Poster and logo design","تصميم بوستر وشعار","Omar Nabil","عمر نبيل",120,4.7,12,"Clean logos, posters and social media designs for your club or project.","شعارات وبوسترات وتصميمات سوشيال ميديا نظيفة لنادي أو مشروعك."),
S("print","Print",3,"printing","Fast printing of reports","طباعة سريعة للتقارير","Hassan Adel","حسن عادل",15,4.6,31,"Color or black and white printing and binding, ready the same day.","طباعة ملونة أو أبيض وأسود مع تجليد، جاهزة في نفس اليوم."),
S("math","Math",4,"lessons","Calculus 1 tutoring","شرح التفاضل والتكامل 1","Youssef Hany","يوسف هاني",90,4.9,19,"Weekly sessions, past-exam solving and summary sheets for engineering math.","جلسات أسبوعية وحل امتحانات سابقة وملخصات لرياضيات الهندسة."),
S("web","Web",5,"lessons","Build your first web page","ابنِ أول صفحة ويب لك","Tarek Hossam","طارق حسام",100,4.8,9,"HTML, CSS and a little JavaScript: build and publish a real page in four sessions.","HTML وCSS وقليل من JavaScript: ابنِ وانشر صفحة حقيقية في أربع جلسات.")];
const COURSES=[
{id:"c1",title:{en:"C++ from scratch",ar:"C++ من الصفر"},seller:{en:"Omar",ar:"عمر"},price:120},
{id:"c2",title:{en:"Python for beginners",ar:"بايثون للمبتدئين"},seller:{en:"Karim",ar:"كريم"},price:90},
{id:"c3",title:{en:"Design basics",ar:"أساسيات التصميم"},seller:{en:"Youssef",ar:"يوسف"},price:150}];
const REVIEWS=[{n:{en:"Mostafa Ali",ar:"مصطفى علي"},s:5,c:{en:"Clear and patient, helped me a lot.",ar:"شرح واضح وصبور وساعدني كتير."}},{n:{en:"Hany Ezz",ar:"هاني عز"},s:4,c:{en:"Good session, on time.",ar:"جلسة كويسة وفي الميعاد."}}];
const T={en:{
nav:{home:"Home",services:"Services",courses:"Courses",requests:"Requests",top:"Top 10",topup:"Top up",earn:"My earnings",offer:"Offer a service",profile:"Profile",admin:"Admin",login:"Log in",signup:"Sign up",logout:"Log out"},
lb:"عربي",pts:"points",bal:"Balance",demo:"Demo only: payments are simulated and no real money moves.",
all:"All",lessons:"Lessons",design:"Design",printing:"Printing",search:"Search services...",
browse:"Browse services",nores:"No services found.",back:"Back to services",reviews:"Reviews",reqsvc:"Request service",verified:"Verified student",
hero1:"Pay with points, or earn them with a skill.",hero2:"Skillo is a student services marketplace for our campus. Offer what you are good at, request what you need, and earn points along the way.",
stu:"students",done:"services done",cats:"categories",pop:"Popular this week",seeall:"See all",
email:"University email",pass:"Password",pass2:"Confirm password",name:"Full name",li:"Log in",su:"Sign up",createacc:"Create account",
newto:"New to Skillo?",have:"Already have an account?",wback:"Welcome back to Skillo",wtxt:"The campus marketplace where students swap services. Pay with points, or earn them with a skill.",
e_name:"Please enter your name.",e_email:"Enter a valid university email.",e_pass:"Password must be at least 6 characters.",e_pass2:"Passwords do not match.",e_bad:"Wrong email or password.",e_exists:"This email is already registered.",
e_det:"Tell us a bit more about what you need (at least 20 characters).",e_need:"Please log in first.",
rq:"Request",rqsub:"Send the details to",send:"Send request",details:"Request details",rok:"Request sent. Status: waiting for the seller.",
myreq:"My requests",status:"Status",service:"Service",date:"Date",pending:"Pending",approved:"Approved",rejected:"Rejected",transferred:"Transferred",
top10:"Top 10 services",rank:"Rank",rating:"Rating",
topupT:"Top up points",choose:"Choose points",method:"Payment method",transfer:"Transfer the amount to:",receipt:"Receipt file name (e.g. receipt.jpg)",submitTop:"Submit top-up request",
e_rec:"Please enter the receipt file name.",topok:"Request received. Status: awaiting confirmation. Points will be added once the transfer is reviewed.",
earnT:"My earnings as a seller",earned:"Points earned",wd:"Withdraw points",wdp:"Points to withdraw",recv:"Receive via",reqwd:"Request withdrawal",wdmin:"Minimum withdrawal is 100 points.",e_wd:"Enter at least 100 points, up to your earned points.",wdok:"Withdrawal request recorded. Status: transfer in progress.",hist:"Withdrawal history",
coursesT:"Courses",lp:"Price in points",buy:"Buy with points",e_bal:"Not enough points. Top up first.",bought:"Purchased. Points were deducted.",
offerT:"Offer a service",otitle:"Service title",ocat:"Category",oprice:"Price in points",odesc:"Description",osend:"Submit for approval",e_title:"Enter a title (at least 5 characters).",e_price:"Enter a price of 1 point or more.",e_desc:"Description must be at least 20 characters.",ook:"Submitted. The admin will review your service.",
prof:"Profile",role:"Role",student:"Student",adm:"Admin",
adminT:"Admin dashboard",users:"Users",active:"Active services",today:"Requests",circ:"Points in circulation",pendS:"Pending service approvals",wreq:"Withdrawal requests (points)",topreq:"Top-up requests",usersT:"Users",approve:"Approve",reject:"Reject",transfer_b:"Transfer",suspend:"Suspend",activate:"Activate",suspended:"Suspended",
e_susp:"This account is suspended.",none:"Nothing here yet.",seller:"Seller",user:"User",amount:"Amount",
nf:"Page not found"},
ar:{
nav:{home:"الرئيسية",services:"الخدمات",courses:"الكورسات",requests:"الطلبات",top:"أفضل 10",topup:"شحن النقاط",earn:"أرباحي",offer:"قدّم خدمة",profile:"الملف الشخصي",admin:"الأدمن",login:"تسجيل الدخول",signup:"إنشاء حساب",logout:"تسجيل الخروج"},
lb:"English",pts:"نقطة",bal:"رصيدك",demo:"عرض تجريبي: الدفع محاكى ولا يتم تحويل فلوس حقيقية.",
all:"الكل",lessons:"دروس",design:"تصميم",printing:"طباعة",search:"ابحث في الخدمات...",
browse:"تصفح الخدمات",nores:"مفيش خدمات.",back:"الرجوع للخدمات",reviews:"التقييمات",reqsvc:"اطلب الخدمة",verified:"طالب موثّق",
hero1:"ادفع بالنقاط، أو اكسبها بمهارتك.",hero2:"سكيلو سوق خدمات للطلبة في الجامعة. قدّم اللي بتتقنه، واطلب اللي محتاجه، واكسب نقاط.",
stu:"طالب",done:"خدمة منفذة",cats:"تصنيفات",pop:"الأكثر طلبًا هذا الأسبوع",seeall:"عرض الكل",
email:"الإيميل الجامعي",pass:"كلمة المرور",pass2:"تأكيد كلمة المرور",name:"الاسم بالكامل",li:"تسجيل الدخول",su:"إنشاء حساب",createacc:"إنشاء الحساب",
newto:"جديد على سكيلو؟",have:"عندك حساب؟",wback:"أهلًا بعودتك إلى سكيلو",wtxt:"سوق الجامعة اللي الطلبة بيتبادلوا فيه الخدمات. ادفع بالنقاط أو اكسبها بمهارتك.",
e_name:"من فضلك اكتب اسمك.",e_email:"اكتب إيميل جامعي صحيح.",e_pass:"كلمة المرور لازم تكون 6 حروف على الأقل.",e_pass2:"كلمتا المرور غير متطابقتين.",e_bad:"الإيميل أو كلمة المرور غلط.",e_exists:"الإيميل ده متسجل قبل كده.",
e_det:"اكتب تفاصيل أكتر عن اللي محتاجه (20 حرف على الأقل).",e_need:"سجّل الدخول الأول.",
rq:"طلب",rqsub:"ابعت التفاصيل إلى",send:"إرسال الطلب",details:"تفاصيل الطلب",rok:"تم إرسال الطلب. الحالة: في انتظار مقدم الخدمة.",
myreq:"طلباتي",status:"الحالة",service:"الخدمة",date:"التاريخ",pending:"قيد الانتظار",approved:"موافق عليه",rejected:"مرفوض",transferred:"تم التحويل",
top10:"أفضل 10 خدمات",rank:"الترتيب",rating:"التقييم",
topupT:"شحن النقاط",choose:"اختر النقاط",method:"طريقة الدفع",transfer:"حوّل المبلغ إلى:",receipt:"اسم ملف الإيصال (مثال: receipt.jpg)",submitTop:"إرسال طلب الشحن",
e_rec:"اكتب اسم ملف الإيصال.",topok:"تم استلام الطلب. الحالة: في انتظار التأكيد. هتتضاف النقاط بعد مراجعة التحويل.",
earnT:"أرباحي كبائع",earned:"النقاط المكتسبة",wd:"سحب النقاط",wdp:"النقاط المراد سحبها",recv:"الاستلام عبر",reqwd:"طلب سحب",wdmin:"الحد الأدنى للسحب 100 نقطة.",e_wd:"اكتب 100 نقطة على الأقل وبحد أقصى نقاطك المكتسبة.",wdok:"تم تسجيل طلب السحب. الحالة: جاري التحويل.",hist:"سجل السحب",
coursesT:"الكورسات",lp:"السعر بالنقاط",buy:"اشترِ بالنقاط",e_bal:"النقاط مش كفاية. اشحن الأول.",bought:"تم الشراء وخصم النقاط.",
offerT:"قدّم خدمة",otitle:"عنوان الخدمة",ocat:"التصنيف",oprice:"السعر بالنقاط",odesc:"الوصف",osend:"إرسال للموافقة",e_title:"اكتب عنوان (5 حروف على الأقل).",e_price:"اكتب سعر نقطة واحدة أو أكتر.",e_desc:"الوصف لازم يكون 20 حرف على الأقل.",ook:"تم الإرسال. الأدمن هيراجع خدمتك.",
prof:"الملف الشخصي",role:"الدور",student:"طالب",adm:"أدمن",
adminT:"لوحة الأدمن",users:"المستخدمين",active:"الخدمات النشطة",today:"الطلبات",circ:"النقاط المتداولة",pendS:"خدمات في انتظار الموافقة",wreq:"طلبات سحب النقاط",topreq:"طلبات الشحن",usersT:"المستخدمين",approve:"موافقة",reject:"رفض",transfer_b:"تحويل",suspend:"إيقاف",activate:"تفعيل",suspended:"موقوف",
e_susp:"الحساب ده موقوف.",none:"لسه مفيش حاجة هنا.",seller:"البائع",user:"المستخدم",amount:"المبلغ",
nf:"الصفحة غير موجودة"}};


const NT={en:{nav:{mycourses:"My courses"},username:"Username",e_user:"Username: 3 to 20 letters, numbers, dot or underscore.",e_taken:"This username is taken.",e_bad:"Wrong username or password.",forgotnote:"Forgot your password? Ask the admin to reset it.",uname:"Username",
 incoming:"Requests to me",mine:"My requests",accepted:"Accepted",delivered:"Delivered",completed:"Completed",declined:"Declined",cancelled:"Cancelled",
 accept:"Accept",decline:"Decline",markdel:"Mark delivered",confirmpay:"Confirm and pay",cancelreq:"Cancel (refund)",rate:"Rate",rated:"Your rating",stars:"Stars",comment:"Comment (optional)",submitrev:"Send review",
 noreviews:"No reviews yet.",held:"are held until you confirm the work.",selfown:"This is your own listing.",unavail:"This listing has no seller yet.",buyer:"Buyer",fromtxt:"From",
 lessons:"Lessons",addlesson:"Add lesson",lessontitle:"Lesson title",lessonkind:"Type",kvideo:"Video link",ktext:"Text",klink:"Link",lcontent:"Content or link",
 buycourse:"Buy this course",owned:"You own this course",open:"Open",coursesby:"By",nocourses:"No approved courses yet.",
 bought:"Bought courses",created:"Courses I created",nomine:"Nothing here yet.",lessonscount:"lessons",pendingc:"Pending course approvals",
 offertype:"What do you want to offer?",tservice:"A service",tcourse:"A course",ctitle:"Course title",cdesc:"What students will learn",cprice:"Price (points)",addl:"Add another lesson",
 cok:"Submitted. The admin will review your course.",needl:"Add at least one lesson with content.",
 photo:"Profile photo (optional)",choosephoto:"Choose photo",save:"Save changes",saved:"Saved.",verify:"Email verification",verified:"Verified",notverified:"Not verified",sendverify:"Send verification email",verifysent:"Verification email sent.",
 chpass:"Change password",curpass:"Current password",newpass:"New password",passok:"Password changed.",passbad:"Current password is wrong.",
 forgot:"Forgot password?",resetsent:"If this email has an account, a reset link was sent.",needemail:"Type your email above first.",
 salesh:"Sales and refunds",kind_course:"Course sale",kind_sale:"Service sale",kind_refund:"Refund",collectnote:"Earnings from sales are added here automatically.",
 reqnote:"Points are held now and paid to the seller only after you confirm the work. You can cancel while it is pending.",reqsent:"Request sent. Points are held until you confirm.",
 revdone:"Thanks for your review.",reviews2:"Reviews",none2:"None yet.",
 pa:"Pending course approvals"},
ar:{nav:{mycourses:"كورساتي"},username:"اسم المستخدم",e_user:"اسم المستخدم: من 3 إلى 20 حرف إنجليزي أو رقم أو نقطة أو _.",e_taken:"اسم المستخدم ده مستخدم.",e_bad:"اسم المستخدم أو كلمة المرور غلط.",forgotnote:"نسيت كلمة المرور؟ اطلب من الأدمن يعيدها.",uname:"اسم المستخدم",
 incoming:"طلبات جاتلي",mine:"طلباتي",accepted:"اتقبل",delivered:"اتسلّم",completed:"اكتمل",declined:"اترفض",cancelled:"اتلغى",
 accept:"اقبل",decline:"ارفض",markdel:"تم التسليم",confirmpay:"أكّد وادفع",cancelreq:"الغي (استرجاع)",rate:"قيّم",rated:"تقييمك",stars:"النجوم",comment:"تعليق (اختياري)",submitrev:"ابعت التقييم",
 noreviews:"مفيش تقييمات لسه.",held:"محجوزة لحد ما تأكد الشغل.",selfown:"ده عرضك انت.",unavail:"العرض ده مالوش بائع لسه.",buyer:"المشتري",fromtxt:"من",
 lessons:"الدروس",addlesson:"أضف درس",lessontitle:"عنوان الدرس",lessonkind:"النوع",kvideo:"رابط فيديو",ktext:"نص",klink:"رابط",lcontent:"المحتوى أو الرابط",
 buycourse:"اشتري الكورس",owned:"الكورس ده بتاعك",open:"افتح",coursesby:"من",nocourses:"مفيش كورسات معتمدة لسه.",
 bought:"الكورسات اللي اشتريتها",created:"الكورسات اللي عملتها",nomine:"مفيش حاجة هنا لسه.",lessonscount:"درس",pendingc:"كورسات مستنية الموافقة",
 offertype:"عايز تعرض إيه؟",tservice:"خدمة",tcourse:"كورس",ctitle:"اسم الكورس",cdesc:"إيه اللي الطالب هيتعلمه",cprice:"السعر (نقاط)",addl:"أضف درس تاني",
 cok:"تم الإرسال. الأدمن هيراجع الكورس.",needl:"أضف درس واحد على الأقل بمحتوى.",
 photo:"صورة البروفايل (اختياري)",choosephoto:"اختار صورة",save:"احفظ التعديلات",saved:"تم الحفظ.",verify:"تأكيد الإيميل",verified:"متأكد",notverified:"مش متأكد",sendverify:"ابعت إيميل التأكيد",verifysent:"اتبعت إيميل التأكيد.",
 chpass:"تغيير كلمة المرور",curpass:"كلمة المرور الحالية",newpass:"كلمة المرور الجديدة",passok:"اتغيرت كلمة المرور.",passbad:"كلمة المرور الحالية غلط.",
 forgot:"نسيت كلمة المرور؟",resetsent:"لو الإيميل ده ليه حساب، اتبعتله لينك إعادة التعيين.",needemail:"اكتب إيميلك فوق الأول.",
 salesh:"المبيعات والاسترجاع",kind_course:"بيع كورس",kind_sale:"بيع خدمة",kind_refund:"استرجاع",collectnote:"أرباح المبيعات بتتضاف هنا تلقائي.",
 reqnote:"النقاط بتتحجز دلوقتي وبتتدفع للبائع بعد ما تأكد الشغل. تقدر تلغي وهو لسه قيد الانتظار.",reqsent:"الطلب اتبعت. النقاط محجوزة لحد ما تأكد.",
 revdone:"شكرا على تقييمك.",reviews2:"التقييمات",none2:"مفيش لسه.",
 pa:"كورسات مستنية الموافقة"}};

// The category chips on the services screen.
const CATS = ["all", "lessons", "design", "printing"];

export { FIREBASE, G, SEED, COURSES, REVIEWS, T, NT, CATS };
