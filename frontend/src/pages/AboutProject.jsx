import { Info, BookOpen, Compass, CheckCircle2, FileSpreadsheet, MapPin, Sprout, TrendingUp, BarChart2, Sparkles, Mic, ChevronRight } from 'lucide-react';
import { useLanguage } from '../i18n';
import { useState } from 'react';

export default function AboutProject() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('features');

  const content = {
    en: {
      title: 'User Guide & Procedures',
      subtitle: 'Learn how to utilize AgriTrack to manage your farm finances and daily activities.',
      featuresTab: 'Core Features',
      guideTab: 'How-to-Use Guide',
      voiceTab: 'Voice Assistant Guide',
      
      featuresTitle: 'What You Can Do on AgriTrack',
      featuresDesc: 'AgriTrack is designed to help farmers digitize their financial logs, track crops, and check market prices seamlessly.',
      
      guidesTitle: 'Step-by-Step Procedures',
      guidesDesc: 'Follow these simple instructions to perform tasks on the website.',

      voiceTitle: 'Hands-Free Voice Commands',
      voiceDesc: 'Speak directly into input boxes featuring microphone icons to fill forms without typing!',

      features: [
        {
          title: 'Financial Dashboard',
          desc: 'Get an overview of your total earnings, total spendings, and net profit margins. It displays charts and warns you about upcoming tasks and budgets.',
          icon: BarChart2,
          color: 'text-blue-600',
          bg: 'bg-blue-50 border-blue-100'
        },
        {
          title: 'Daily Mandi Prices',
          desc: 'Fetch real daily wholesale prices from the Indian Government API. Set state/district filters, use the map-pin button to auto-detect coordinates, or tap crop chips to check rates instantly.',
          icon: TrendingUp,
          color: 'text-amber-600',
          bg: 'bg-amber-50 border-amber-100'
        },
        {
          title: 'Expense & Income Logging',
          desc: 'Keep track of every rupee. Log seeding, fertilizer, labor, and crop sales. Auto-calculates totals and lets you upload bills for proof.',
          icon: FileSpreadsheet,
          color: 'text-emerald-600',
          bg: 'bg-emerald-50 border-emerald-100'
        },
        {
          title: 'AI Bill Scanner',
          desc: 'No time to type? Take a photo or upload a receipt image, and our Gemini AI will scan it, extract products, prices, and quantities, and pre-fill the form for you.',
          icon: Sparkles,
          color: 'text-purple-600',
          bg: 'bg-purple-50 border-purple-100'
        },
        {
          title: 'Crop Cycle Manager',
          desc: 'Log and monitor your crops (planting dates, acres, variety, status). Know exactly when you planted and track status from Active to Harvested.',
          icon: Sprout,
          color: 'text-green-600',
          bg: 'bg-green-50 border-green-100'
        },
        {
          title: 'Farm Task Scheduler',
          desc: 'Set tasks for watering, spraying, or harvesting. Give priority levels (High, Low) and mark them complete when done.',
          icon: CheckCircle2,
          color: 'text-rose-600',
          bg: 'bg-rose-50 border-rose-100'
        }
      ],

      guides: [
        {
          step: '1',
          title: 'Setting Up Your Profile & Location',
          desc: 'Go to the Profile tab. Type your state and district (e.g. "Salem, Tamil Nadu") and click Save. This automatically sets your default regional Mandi price results so you see local prices whenever you log in.'
        },
        {
          step: '2',
          title: 'Searching Mandi Prices & Mandis',
          desc: 'Open the Daily Prices tab. You can: (1) Click "Detect Location" (map-pin) to fetch coordinates and set filters. (2) Tap any crop chip at the top to filter by that crop. (3) Type a specific mandi name (e.g., "Baripada APMC") in the District field to see prices in that market.'
        },
        {
          step: '3',
          title: 'Logging Incomes with Auto-Calculation',
          desc: 'Go to Incomes and click "Add Income". Speak or type the crop and buyer names. Input the Quantity and Price per unit. The app will automatically compute the Total Amount! Click Save (optional: upload a photo of the receipt).'
        },
        {
          step: '4',
          title: 'Logging Expenses with the AI Bill Scanner',
          desc: 'Go to Expenses. Click "Add Expense". Instead of typing, click the "Scan Receipt" button at the top of the form, choose your bill photo, and wait. The AI will read the bill and auto-fill the amount, crop, and crop-type details for you.'
        },
        {
          step: '5',
          title: 'Analyzing Financial Progress',
          desc: 'Go to the Reports tab. Select Monthly, Weekly, or Yearly filters. The app aggregates your logged expenses and incomes into a beautiful financial comparison table, showing your net profits or losses over time.'
        }
      ],

      voiceCommands: [
        {
          lang: 'English Commands',
          examples: [
            { cmd: 'Saying crop names like "Paddy", "Wheat", "Onion"', action: 'Fills the crop name inputs instantly.' },
            { cmd: 'Saying numbers like "Five hundred", "One thousand"', action: 'Automatically converts and inputs "500" or "1000" in amount fields.' },
            { cmd: 'Saying buyer names like "Local Market", "Mandi"', action: 'Fills the buyer fields in the form.' }
          ]
        },
        {
          lang: 'தமிழ் கட்டளைகள் (Tamil)',
          examples: [
            { cmd: '"நெல்", "வெங்காயம்", "தக்காளி" போன்ற பயிர் பெயர்கள்', action: 'பயிர் உள்ளீட்டு பெட்டியை தானாகவே நிரப்புகிறது.' },
            { cmd: '"ஐந்நூறு", "ஆயிரம்" போன்ற எண்கள்', action: 'மதிப்பை "500" அல்லது "1000" என மாற்றி தொகையை நிரப்புகிறது.' }
          ]
        },
        {
          lang: 'हिंदी निर्देश (Hindi)',
          examples: [
            { cmd: '"धान", "प्याज", "टमाटर" जैसी फसलों के नाम', action: 'फसल के नाम वाले स्थान को स्वतः भरता है।' },
            { cmd: '"पांच सौ", "एक हजार" जैसी संख्याएं', action: 'संख्या को अंकों "500" या "1000" में बदलकर राशि वाले स्थान को भरता है।' }
          ]
        }
      ]
    },
    ta: {
      title: 'பயனர் வழிகாட்டி மற்றும் வழிமுறைகள்',
      subtitle: 'உங்கள் பண்ணை நிதிகள் மற்றும் அன்றாட நடவடிக்கைகளை அக்ரிட்ராக் மூலம் எவ்வாறு நிர்வகிப்பது என்பதை அறியுங்கள்.',
      featuresTab: 'முக்கிய அம்சங்கள்',
      guideTab: 'பயன்பாட்டு கையேடு',
      voiceTab: 'குரல் வழிகாட்டி',
      
      featuresTitle: 'அக்ரிட்ராக் மூலம் நீங்கள் என்ன செய்ய முடியும்',
      featuresDesc: 'பண்ணையாளர்கள் தங்களின் நிதி பதிவுகளை டிஜிட்டல் மயமாக்கவும், பயிர்களைக் கண்காணிக்கவும், சந்தை விலைகளை எளிதாகச் சரிபார்க்கவும் அக்ரிட்ராக் வடிவமைக்கப்பட்டுள்ளது.',
      
      guidesTitle: 'படிப்படியான வழிமுறைகள்',
      guidesDesc: 'இணையதளத்தில் உள்ள அம்சங்களை பயன்படுத்த கீழே உள்ள எளிய வழிமுறைகளைப் பின்பற்றவும்.',

      voiceTitle: 'குரல் வழி உள்ளீட்டு கட்டளைகள்',
      voiceDesc: 'விசைப்பலகையில் தட்டச்சு செய்யாமல், மைக்ரோஃபோன் ஐகான் உள்ள பெட்டிகளில் நேரடியாகப் பேசி படிவங்களை நிரப்பலாம்!',

      features: [
        {
          title: 'நிதி டாஷ்போர்டு',
          desc: 'உங்கள் மொத்த வருமானம், மொத்த செலவு மற்றும் நிகர லாப வரம்புகளின் மேலோட்டத்தைப் பெறுங்கள். இது வரைபடங்கள் மற்றும் வரவிருக்கும் பணிகள் மற்றும் வரம்புகளை உங்களுக்குக் காட்டுகிறது.',
          icon: BarChart2,
          color: 'text-blue-600',
          bg: 'bg-blue-50 border-blue-100'
        },
        {
          title: 'தினசரி மண்டி விலைகள்',
          desc: 'இந்திய அரசு API இலிருந்து நேரடி தினசரி விலைகளைப் பெறுங்கள். மாநில/மாவட்ட வடிகட்டிகளை அமைக்கவும், இருப்பிடத்தை கண்டறிய மேப்-பின் பொத்தானைப் பயன்படுத்தவும் அல்லது பயிர் சில்லுகளைத் தட்டவும்.',
          icon: TrendingUp,
          color: 'text-amber-600',
          bg: 'bg-amber-50 border-amber-100'
        },
        {
          title: 'செலவு மற்றும் வருமான பதிவு',
          desc: 'ஒவ்வொரு ரூபாயையும் கண்காணிக்கவும். விதைப்பு, உரம், தொழிலாளர்கள் மற்றும் பயிர் விற்பனையை பதிவு செய்யவும். தொகையை தானாகவே கணக்கிட்டு, பில்களை பதிவேற்ற அனுமதிக்கிறது.',
          icon: FileSpreadsheet,
          color: 'text-emerald-600',
          bg: 'bg-emerald-50 border-emerald-100'
        },
        {
          title: 'AI பில் ஸ்கேனர்',
          desc: 'தட்டச்சு செய்ய நேரமில்லையா? ரசீது புகைப்படத்தை பதிவேற்றவும், எங்களின் Gemini AI அதை ஸ்கேன் செய்து, பொருட்கள், விலைகள் மற்றும் அளவுகளைப் பிரித்தெடுத்து, படிवத்தை உங்களுக்காக நிரப்பும்.',
          icon: Sparkles,
          color: 'text-purple-600',
          bg: 'bg-purple-50 border-purple-100'
        },
        {
          title: 'பயிர் சுழற்சி மேலாளர்',
          desc: 'உங்கள் பயிர்களை (நடவு தேதிகள், ஏக்கர்கள், ரகம், நிலை) பதிவு செய்து கண்காணிக்கவும். நடவு செய்த தேதியிலிருந்து அறுவடை வரை பயிர் நிலைகளை கண்காணிக்கவும்.',
          icon: Sprout,
          color: 'text-green-600',
          bg: 'bg-green-50 border-green-100'
        },
        {
          title: 'பண்ணை பணி அட்டவணை',
          desc: 'நீர்ப்பாசனம், உரம் தெளித்தல் அல்லது அறுவடை போன்ற பணிகளை அமைக்கவும். முன்னுரிமை நிலைகளை (உயர், குறைந்த) வழங்கி, முடிந்ததும் குறியிடவும்.',
          icon: CheckCircle2,
          color: 'text-rose-600',
          bg: 'bg-rose-50 border-rose-100'
        }
      ],

      guides: [
        {
          step: '1',
          title: 'உங்கள் சுயவிவரம் மற்றும் இருப்பிடத்தை அமைத்தல்',
          desc: 'சுயவிவரம் (Profile) பக்கத்திற்குச் செல்லவும். உங்கள் மாநிலம் மற்றும் மாவட்டத்தை உள்ளிட்டு (எ.கா. "Salem, Tamil Nadu") சேமிக்கவும். இது நீங்கள் உள்நுழையும் போதெல்லாம் உள்ளூர் விலைகளைக் காட்ட உதவும்.'
        },
        {
          step: '2',
          title: 'மண்டி விலைகளை தேடுதல்',
          desc: 'தினசரி விலைகள் பக்கத்தைத் திறக்கவும். இருப்பிடத்தை கண்டறிய வரைபடக் குறியீட்டை அழுத்தலாம், அல்லது மேலே உள்ள பயிர் சில்லுகளைத் தட்டி தேடலாம், அல்லது குறிப்பிட்ட மண்டி பெயரை (எ.கா. "Salem APMC") மாவட்டம் பகுதியில் தட்டச்சு செய்து தேடலாம்.'
        },
        {
          step: '3',
          title: 'வருமானத்தை தானியங்கி கணக்கீட்டுடன் பதிவு செய்தல்',
          desc: 'வருமானம் பக்கத்திற்குச் செல்லவும் "வருமானத்தைச் சேர்" என்பதை அழுத்தவும். அளவு (Quantity) மற்றும் ஒரு யூனிட் விலையை (Price per unit) உள்ளிடவும். ஆப் தானாகவே மொத்த தொகையைக் கணக்கிடும்! பின் சேமிக்கவும்.'
        },
        {
          step: '4',
          title: 'AI பில் ஸ்கேனர் மூலம் செலவுகளைப் பதிவு செய்தல்',
          desc: 'செலவுகள் பக்கத்திற்குச் செல்லவும். "செலவைச் சேர்" என்பதை அழுத்தவும். தட்டச்சு செய்வதற்குப் பதிலாக படிவத்தின் மேலே உள்ள "பில் ஸ்கேன் செய்" பொத்தானை அழுத்தி, ரசீது புகைப்படத்தைத் தேர்ந்தெடுக்கவும். AI அதை முழுமையாகப் படித்து விவரங்களை நிரப்பும்.'
        },
        {
          step: '5',
          title: 'நிதி முன்னேற்றத்தை பகுப்பாய்வு செய்தல்',
          desc: 'அறிக்கைகள் (Reports) பக்கத்திற்குச் செல்லவும். மாதாந்திர, வாராந்திர அல்லது வருடாந்திர வடிகட்டிகளைத் தேர்ந்தெடுக்கவும். உங்கள் செலவுகள் மற்றும் வருமானங்கள் ஒப்பீட்டு அட்டவணையாக காட்சியளிக்கும்.'
        }
      ],

      voiceCommands: [
        {
          lang: 'English Commands',
          examples: [
            { cmd: 'Saying crop names like "Paddy", "Wheat", "Onion"', action: 'Fills the crop name inputs instantly.' },
            { cmd: 'Saying numbers like "Five hundred", "One thousand"', action: 'Automatically converts and inputs "500" or "1000" in amount fields.' }
          ]
        },
        {
          lang: 'தமிழ் கட்டளைகள் (Tamil)',
          examples: [
            { cmd: '"நெல்", "வெங்காயம்", "தக்காளி" போன்ற பயிர் பெயர்கள்', action: 'பயிர் உள்ளீட்டு பெட்டியை தானாகவே நிரப்புகிறது.' },
            { cmd: '"ஐந்நூறு", "ஆயிரம்" போன்ற எண்கள்', action: 'மதிப்பை "500" அல்லது "1000" என மாற்றி தொகையை நிரப்புகிறது.' }
          ]
        },
        {
          lang: 'हिंदी निर्देश (Hindi)',
          examples: [
            { cmd: '"धान", "प्याज", "टमाटर" जैसी फसलों के नाम', action: 'फसल के नाम वाले स्थान को स्वतः भरता है।' },
            { cmd: '"पांच सौ", "एक हजार" जैसी संख्याएं', action: 'संख्या को अंकों "500" या "1000" में बदलकर राशि वाले स्थान को भरता है।' }
          ]
        }
      ]
    },
    hi: {
      title: 'उपयोगकर्ता मार्गदर्शिका और प्रक्रियाएं',
      subtitle: 'सीखें कि अपने खेत के वित्त और दैनिक गतिविधियों का प्रबंधन करने के लिए एग्रीट्रैक का उपयोग कैसे करें।',
      featuresTab: 'मुख्य विशेषताएं',
      guideTab: 'उपयोग मार्गदर्शिका',
      voiceTab: 'आवाज सहायक गाइड',
      
      featuresTitle: 'आप एग्रीट्रैक पर क्या कर सकते हैं',
      featuresDesc: 'एग्रीट्रैक को किसानों को उनके वित्तीय लॉग को डिजिटल बनाने, फसलों को ट्रैक करने और मंडी कीमतों को आसानी से जांचने में मदद करने के लिए डिज़ाइन किया गया है।',
      
      guidesTitle: 'पद्धतिबद्ध प्रक्रियाएं',
      guidesDesc: 'वेबसाइट पर विभिन्न सुविधाओं का उपयोग करने के लिए इन सरल निर्देशों का पालन करें।',

      voiceTitle: 'हैंड्स-फ्री वॉयस कमांड (आवाज निर्देश)',
      voiceDesc: 'बिना टाइप किए फॉर्म भरने के लिए माइक्रोफ़ोन आइकन वाले इनपुट बॉक्स में सीधे बोलें!',

      features: [
        {
          title: 'वित्तीय डैशबोर्ड',
          desc: 'अपनी कुल कमाई, कुल खर्च और शुद्ध लाभ मार्जिन का अवलोकन प्राप्त करें। यह चार्ट दिखाता है और आपको आगामी कार्यों और बजट के बारे में सचेत करता है।',
          icon: BarChart2,
          color: 'text-blue-600',
          bg: 'bg-blue-50 border-blue-100'
        },
        {
          title: 'दैनिक मंडी कीमतें',
          desc: 'भारतीय सरकारी एपीआई से वास्तविक दैनिक थोक कीमतें प्राप्त करें। राज्य/जिला फिल्टर सेट करें, स्थान का पता लगाने के लिए मानचित्र-पिन बटन का उपयोग करें, या फसल चिप्स पर टैप करें।',
          icon: TrendingUp,
          color: 'text-amber-600',
          bg: 'bg-amber-50 border-amber-100'
        },
        {
          title: 'खर्च और आय लॉगिंग',
          desc: 'एक-एक रुपये का हिसाब रखें। बुवाई, उर्वरक, श्रम और फसल बिक्री को लॉग करें। यह स्वचालित रूप से कुल राशि की गणना करता है और आपको बिल फोटो अपलोड करने देता है।',
          icon: FileSpreadsheet,
          color: 'text-emerald-600',
          bg: 'bg-emerald-50 border-emerald-100'
        },
        {
          title: 'AI बिल स्कैनर',
          desc: 'टाइप करने का समय नहीं है? रसीद की एक फोटो अपलोड करें, और हमारा जेमिनी एआई इसे स्कैन करेगा, उत्पादों, कीमतों और मात्राओं को निकालेगा, और आपके लिए फॉर्म भर देगा।',
          icon: Sparkles,
          color: 'text-purple-600',
          bg: 'bg-purple-50 border-purple-100'
        },
        {
          title: 'फसल चक्र प्रबंधक',
          desc: 'अपनी फसलों (रोपण तिथियों, एकड़, किस्म, स्थिति) को लॉग और मॉनिटर करें। जानें कि आपने कब रोपण किया था और सक्रिय से कटाई तक की स्थिति को ट्रैक करें।',
          icon: Sprout,
          color: 'text-green-600',
          bg: 'bg-green-50 border-green-100'
        },
        {
          title: 'खेत कार्य अनुसूचक',
          desc: 'पानी देने, छिड़काव करने या कटाई के लिए कार्य निर्धारित करें। प्राथमिकता स्तर (उच्च, निम्न) दें और पूरा होने पर टिक मार्क करें।',
          icon: CheckCircle2,
          color: 'text-rose-600',
          bg: 'bg-rose-50 border-rose-100'
        }
      ],

      guides: [
        {
          step: '1',
          title: 'अपना प्रोफ़ाइल और स्थान सेट करना',
          desc: 'प्रोफ़ाइल (Profile) टैब पर जाएं। अपना राज्य और जिला (जैसे "Salem, Tamil Nadu") टाइप करें और सेव करें। यह स्वचालित रूप से आपके क्षेत्र की स्थानीय मंडी कीमतों को डिफ़ॉल्ट रूप से सेट कर देगा।'
        },
        {
          step: '2',
          title: 'मंडी की कीमतों की खोज करना',
          desc: 'दैनिक कीमतें टैब खोलें। आप: (1) स्थान का पता लगाने के लिए मैप-पिन पर क्लिक कर सकते हैं। (2) फसल फिल्टर करने के लिए किसी भी फसल चिप पर टैप कर सकते हैं। (3) जिले वाले बॉक्स में मंडी का नाम (जैसे "Salem APMC") लिखकर विशिष्ट मंडी खोज सकते हैं।'
        },
        {
          step: '3',
          title: 'स्वचालित गणना के साथ आय दर्ज करना',
          desc: 'आय (Incomes) में जाएं और "आय जोड़ें" पर क्लिक करें। फसल का नाम, मात्रा (Quantity) और प्रति यूनिट मूल्य (Price per unit) दर्ज करें। ऐप कुल राशि की गणना खुद करेगा! फिर सेव करें।'
        },
        {
          step: '4',
          title: 'AI बिल स्कैनर से खर्च दर्ज करना',
          desc: 'खर्च (Expenses) पर जाएं। "खर्च जोड़ें" पर क्लिक करें। टाइप करने के बजाय फॉर्म के शीर्ष पर "बिल स्कैन करें" बटन पर क्लिक करें, रसीद का फोटो चुनें, और प्रतीक्षा करें। एआई विवरण स्वतः भर देगा।'
        },
        {
          step: '5',
          title: 'वित्तीय प्रगति का विश्लेषण करना',
          desc: 'रिपोर्ट (Reports) टैब पर जाएं। मासिक, साप्ताहिक या वार्षिक फ़िल्टर चुनें। यह आपके खर्चों और आय को एक सुंदर तुलनात्मक तालिका में दिखाता है।'
        }
      ],

      voiceCommands: [
        {
          lang: 'English Commands',
          examples: [
            { cmd: 'Saying crop names like "Paddy", "Wheat", "Onion"', action: 'Fills the crop name inputs instantly.' },
            { cmd: 'Saying numbers like "Five hundred", "One thousand"', action: 'Automatically converts and inputs "500" or "1000" in amount fields.' },
            { cmd: 'Saying buyer names like "Local Market", "Mandi"', action: 'Fills the buyer fields in the form.' }
          ]
        },
        {
          lang: 'தமிழ் கட்டளைகள் (Tamil)',
          examples: [
            { cmd: '"நெல்", "வெங்காயம்", "தக்காளி" போன்ற பயிர் பெயர்கள்', action: 'பயிர் உள்ளீட்டு பெட்டியை தானாகவே நிரப்புகிறது.' },
            { cmd: '"ஐந்நூறு", "ஆயிரம்" போன்ற எண்கள்', action: 'மதிப்பை "500" அல்லது "1000" என மாற்றி தொகையை நிரப்புகிறது.' }
          ]
        },
        {
          lang: 'हिंदी निर्देश (Hindi)',
          examples: [
            { cmd: '"धान", "प्याज", "टमाटर" जैसी फसलों के नाम', action: 'फसल के नाम वाले स्थान को स्वतः भरता है।' },
            { cmd: '"पांच सौ", "एक हजार" जैसी संख्याएं', action: 'संख्या को अंकों "500" या "1000" में बदलकर राशि वाले स्थान को भरता है।' }
          ]
        }
      ]
    }
  };

  const current = content[language] || content.en;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Clean Page Header */}
      <div className="pb-4 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900">
          {current.title}
        </h1>
        <p className="text-sm text-gray-500 mt-1">{current.subtitle}</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('features')}
          className={`px-4 py-2.5 font-bold text-xs border-b-2 transition-all ${
            activeTab === 'features' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          {current.featuresTab}
        </button>
        <button
          onClick={() => setActiveTab('guides')}
          className={`px-4 py-2.5 font-bold text-xs border-b-2 transition-all ${
            activeTab === 'guides' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          {current.guideTab}
        </button>
        <button
          onClick={() => setActiveTab('voice')}
          className={`px-4 py-2.5 font-bold text-xs border-b-2 transition-all ${
            activeTab === 'voice' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          {current.voiceTab}
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'features' && (
        <div className="space-y-6">
          <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl">
            <h3 className="text-xs font-bold text-emerald-900 uppercase tracking-wider">{current.featuresTitle}</h3>
            <p className="text-xs text-emerald-700 mt-1 leading-relaxed">{current.featuresDesc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {current.features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div key={idx} className="card p-5 bg-white flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div>
                    <div className={`w-8 h-8 rounded-lg ${feature.bg} ${feature.color} flex items-center justify-center mb-3 border`}>
                      <Icon size={16} />
                    </div>
                    <h4 className="font-semibold text-gray-900 text-sm mb-1">{feature.title}</h4>
                    <p className="text-xs text-gray-500 leading-normal">{feature.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'guides' && (
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
            <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wider">{current.guidesTitle}</h3>
            <p className="text-xs text-blue-700 mt-1 leading-relaxed">{current.guidesDesc}</p>
          </div>

          <div className="space-y-3">
            {current.guides.map((guide, idx) => (
              <div key={idx} className="card p-5 bg-white flex items-start gap-4 hover:border-blue-100 transition-colors">
                <div className="w-6 h-6 rounded-full bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">
                  {guide.step}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm mb-1">{guide.title}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{guide.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'voice' && (
        <div className="space-y-6">
          <div className="bg-purple-50 border border-purple-100 p-4 rounded-xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <Mic size={16} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-purple-900 uppercase tracking-wider">{current.voiceTitle}</h3>
              <p className="text-xs text-purple-700 mt-0.5 leading-relaxed">{current.voiceDesc}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {current.voiceCommands.map((section, idx) => (
              <div key={idx} className="card p-5 bg-white space-y-4">
                <h4 className="font-semibold text-gray-900 text-xs border-b border-gray-50 pb-2 flex items-center gap-1.5">
                  <Compass size={14} className="text-purple-600" />
                  {section.lang}
                </h4>
                <div className="space-y-2">
                  {section.examples.map((ex, eIdx) => (
                    <div key={eIdx} className="space-y-1 bg-gray-50 p-2.5 rounded-lg border border-gray-100/50">
                      <p className="text-2xs font-bold text-purple-600">💬 {ex.cmd}</p>
                      <p className="text-2xs text-gray-500 leading-normal flex items-start gap-1">
                        <ChevronRight size={10} className="mt-0.5 shrink-0" />
                        {ex.action}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
