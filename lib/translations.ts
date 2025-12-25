export type Language = "en" | "kn" | "te" | "ta" | "hi"

export interface Translations {
  // Header
  appName: string
  tagline: string
  liveData: string
  offline: string

  // Main page
  mainTitle: string
  mainDescription: string
  predictButton: string

  // Form labels
  selectCommodity: string
  selectMarket: string
  selectTransaction: string
  selectForecast: string
  chooseCrop: string
  chooseMarket: string
  selectType: string
  selectPeriod: string

  // Transaction types
  buy: string
  sell: string

  // Forecast periods
  day1: string
  day7: string
  day14: string
  day30: string

  // Current price
  currentPrice: string
  liveMarketData: string

  // Feature cards
  aiForecasts: string
  aiForecastsDesc: string
  weatherIntegration: string
  weatherIntegrationDesc: string
  multiMarketAnalysis: string
  multiMarketAnalysisDesc: string
  cropDoctor: string
  cropDoctorDesc: string
  cropPlanner: string
  cropPlannerDesc: string

  // Common
  loading: string
  refresh: string
  reconnect: string
  newLabel: string

  // Language names
  languageName: string
}

export const translations: Record<Language, Translations> = {
  en: {
    appName: "AgriPrice Predictor",
    tagline: "Smart Agricultural Price Forecasting",
    liveData: "Live Data",
    offline: "Offline",

    mainTitle: "Predict Agricultural Commodity Prices",
    mainDescription:
      "Get accurate AI-powered price forecasts with weather analysis and market insights. Make informed decisions with data-driven predictions powered by Gemini AI.",
    predictButton: "Generate AI Prediction",

    selectCommodity: "Select Commodity",
    selectMarket: "Select Market",
    selectTransaction: "Transaction Type",
    selectForecast: "Forecast Period",
    chooseCrop: "Choose a crop...",
    chooseMarket: "Choose a market...",
    selectType: "Select type...",
    selectPeriod: "Select period...",

    buy: "Buy (Purchase)",
    sell: "Sell",

    day1: "1 Day",
    day7: "7 Days",
    day14: "14 Days",
    day30: "30 Days",

    currentPrice: "Current Price in",
    liveMarketData: "Live market data with weather impact",

    aiForecasts: "AI-Powered Forecasts",
    aiForecastsDesc: "Advanced machine learning with XGBoost and LSTM models for accurate price predictions.",
    weatherIntegration: "Weather Integration",
    weatherIntegrationDesc: "Real-time weather data analysis with agricultural impact scoring for better predictions.",
    multiMarketAnalysis: "Multi-Market Analysis",
    multiMarketAnalysisDesc: "Compare prices across markets with live AGMARKNET data and regional insights.",
    cropDoctor: "AI Crop Doctor",
    cropDoctorDesc: "Upload photos of your crops to detect diseases and get treatment advice instantly.",
    cropPlanner: "AI Crop Planner",
    cropPlannerDesc: "Get AI recommendations on which crops to plant based on weather and market trends.",

    loading: "Loading...",
    refresh: "Refresh Live Data",
    reconnect: "Reconnect",
    newLabel: "New",

    languageName: "English",
  },
  kn: {
    appName: "ಕೃಷಿ ಬೆಲೆ ಮುನ್ಸೂಚಕ",
    tagline: "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಬೆಲೆ ಮುನ್ಸೂಚನೆ",
    liveData: "ಲೈವ್ ಡೇಟಾ",
    offline: "ಆಫ್‌ಲೈನ್",

    mainTitle: "ಕೃಷಿ ಸರಕುಗಳ ಬೆಲೆಗಳನ್ನು ಮುನ್ಸೂಚಿಸಿ",
    mainDescription:
      "ಹವಾಮಾನ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಒಳನೋಟಗಳೊಂದಿಗೆ ನಿಖರವಾದ AI-ಚಾಲಿತ ಬೆಲೆ ಮುನ್ಸೂಚನೆಗಳನ್ನು ಪಡೆಯಿರಿ. Gemini AI ಮೂಲಕ ಡೇಟಾ-ಚಾಲಿತ ಮುನ್ಸೂಚನೆಗಳೊಂದಿಗೆ ತಿಳುವಳಿಕೆಯುಳ್ಳ ನಿರ್ಧಾರಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ.",
    predictButton: "AI ಮುನ್ಸೂಚನೆ ರಚಿಸಿ",

    selectCommodity: "ಸರಕು ಆಯ್ಕೆಮಾಡಿ",
    selectMarket: "ಮಾರುಕಟ್ಟೆ ಆಯ್ಕೆಮಾಡಿ",
    selectTransaction: "ವ್ಯವಹಾರ ಪ್ರಕಾರ",
    selectForecast: "ಮುನ್ಸೂಚನೆ ಅವಧಿ",
    chooseCrop: "ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ...",
    chooseMarket: "ಮಾರುಕಟ್ಟೆ ಆಯ್ಕೆಮಾಡಿ...",
    selectType: "ಪ್ರಕಾರ ಆಯ್ಕೆಮಾಡಿ...",
    selectPeriod: "ಅವಧಿ ಆಯ್ಕೆಮಾಡಿ...",

    buy: "ಖರೀದಿ",
    sell: "ಮಾರಾಟ",

    day1: "೧ ದಿನ",
    day7: "೭ ದಿನಗಳು",
    day14: "೧೪ ದಿನಗಳು",
    day30: "೩೦ ದಿನಗಳು",

    currentPrice: "ಪ್ರಸ್ತುತ ಬೆಲೆ",
    liveMarketData: "ಹವಾಮಾನ ಪ್ರಭಾವದೊಂದಿಗೆ ಲೈವ್ ಮಾರುಕಟ್ಟೆ ಡೇಟಾ",

    aiForecasts: "AI-ಚಾಲಿತ ಮುನ್ಸೂಚನೆಗಳು",
    aiForecastsDesc: "ನಿಖರ ಬೆಲೆ ಮುನ್ಸೂಚನೆಗಳಿಗಾಗಿ XGBoost ಮತ್ತು LSTM ಮಾದರಿಗಳೊಂದಿಗೆ ಮುಂದುವರಿದ ಯಂತ್ರ ಕಲಿಕೆ.",
    weatherIntegration: "ಹವಾಮಾನ ಏಕೀಕರಣ",
    weatherIntegrationDesc: "ಉತ್ತಮ ಮುನ್ಸೂಚನೆಗಳಿಗಾಗಿ ಕೃಷಿ ಪ್ರಭಾವ ಸ್ಕೋರಿಂಗ್‌ನೊಂದಿಗೆ ನೈಜ-ಸಮಯ ಹವಾಮಾನ ಡೇಟಾ ವಿಶ್ಲೇಷಣೆ.",
    multiMarketAnalysis: "ಬಹು-ಮಾರುಕಟ್ಟೆ ವಿಶ್ಲೇಷಣೆ",
    multiMarketAnalysisDesc: "ಲೈವ್ AGMARKNET ಡೇಟಾ ಮತ್ತು ಪ್ರಾದೇಶಿಕ ಒಳನೋಟಗಳೊಂದಿಗೆ ಮಾರುಕಟ್ಟೆಗಳಾದ್ಯಂತ ಬೆಲೆಗಳನ್ನು ಹೋಲಿಕೆ ಮಾಡಿ.",
    cropDoctor: "AI ಬೆಳೆ ವೈದ್ಯರು",
    cropDoctorDesc: "ರೋಗಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಮತ್ತು ತ್ವರಿತವಾಗಿ ಚಿಕಿತ್ಸೆ ಸಲಹೆಯನ್ನು ಪಡೆಯಲು ನಿಮ್ಮ ಬೆಳೆಗಳ ಫೋಟೋಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    cropPlanner: "AI ಬೆಳೆ ಯೋಜಕ",
    cropPlannerDesc: "ಹವಾಮಾನ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಪ್ರವೃತ್ತಿಗಳ ಆಧಾರದ ಮೇಲೆ ಯಾವ ಬೆಳೆಗಳನ್ನು ನೆಡಬೇಕೆಂದು AI ಶಿಫಾರಸುಗಳನ್ನು ಪಡೆಯಿರಿ.",

    loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    refresh: "ಲೈವ್ ಡೇಟಾ ರಿಫ್ರೆಶ್ ಮಾಡಿ",
    reconnect: "ಮರುಸಂಪರ್ಕಿಸಿ",
    newLabel: "ಹೊಸದು",

    languageName: "ಕನ್ನಡ",
  },
  te: {
    appName: "వ్యవసాయ ధర అంచనా",
    tagline: "స్మార్ట్ వ్యవసాయ ధర అంచనా",
    liveData: "లైవ్ డేటా",
    offline: "ఆఫ్‌లైన్",

    mainTitle: "వ్యవసాయ వస్తువుల ధరలను అంచనా వేయండి",
    mainDescription:
      "వాతావరణ విశ్లేషణ మరియు మార్కెట్ అంతర్దృష్టులతో ఖచ్చితమైన AI-ఆధారిత ధర అంచనాలను పొందండి. Gemini AI ద్వారా డేటా-ఆధారిత అంచనాలతో సమాచార నిర్ణయాలు తీసుకోండి.",
    predictButton: "AI అంచనా రూపొందించండి",

    selectCommodity: "వస్తువు ఎంచుకోండి",
    selectMarket: "మార్కెట్ ఎంచుకోండి",
    selectTransaction: "లావాదేవీ రకం",
    selectForecast: "అంచనా కాలం",
    chooseCrop: "పంట ఎంచుకోండి...",
    chooseMarket: "మార్కెట్ ఎంచుకోండి...",
    selectType: "రకం ఎంచుకోండి...",
    selectPeriod: "కాలం ఎంచుకోండి...",

    buy: "కొనుగోలు",
    sell: "అమ్మకం",

    day1: "1 రోజు",
    day7: "7 రోజులు",
    day14: "14 రోజులు",
    day30: "30 రోజులు",

    currentPrice: "ప్రస్తుత ధర",
    liveMarketData: "వాతావరణ ప్రభావంతో లైవ్ మార్కెట్ డేటా",

    aiForecasts: "AI-ఆధారిత అంచనాలు",
    aiForecastsDesc: "ఖచ్చితమైన ధర అంచనాల కోసం XGBoost మరియు LSTM మోడల్స్‌తో అధునాతన మెషిన్ లెర్నింగ్.",
    weatherIntegration: "వాతావరణ ఏకీకరణ",
    weatherIntegrationDesc: "మెరుగైన అంచనాల కోసం వ్యవసాయ ప్రభావ స్కోరింగ్‌తో రియల్-టైమ్ వాతావరణ డేటా విశ్లేషణ.",
    multiMarketAnalysis: "మల్టీ-మార్కెట్ విశ్లేషణ",
    multiMarketAnalysisDesc: "లైవ్ AGMARKNET డేటా మరియు ప్రాంతీయ అంతర్దృష్టులతో మార్కెట్ల మధ్య ధరలను పోల్చండి.",
    cropDoctor: "AI పంట డాక్టర్",
    cropDoctorDesc: "వ్యాధులను గుర్తించడానికి మరియు తక్షణమే చికిత్స సలహాను పొందడానికి మీ పంటల ఫోటోలను అప్‌లోడ్ చేయండి.",
    cropPlanner: "AI పంట ప్లానర్",
    cropPlannerDesc: "వాతావరణం మరియు మార్కెట్ ట్రెండ్‌ల ఆధారంగా ఏ పంటలను నాటాలనే దానిపై AI సిఫార్సులను పొందండి.",

    loading: "లోడ్ అవుతోంది...",
    refresh: "లైవ్ డేటా రిఫ్రెష్ చేయండి",
    reconnect: "తిరిగి కనెక్ట్ చేయండి",
    newLabel: "కొత్తది",

    languageName: "తెలుగు",
  },
  ta: {
    appName: "வேளாண் விலை முன்னறிவிப்பு",
    tagline: "ஸ்மார்ட் வேளாண் விலை முன்னறிவிப்பு",
    liveData: "நேரடி தரவு",
    offline: "ஆஃப்லைன்",

    mainTitle: "வேளாண் பொருட்களின் விலைகளை முன்னறிவிக்கவும்",
    mainDescription:
      "வானிலை பகுப்பாய்வு மற்றும் சந்தை நுண்ணறிவுகளுடன் துல்லியமான AI-இயக்கப்படும் விலை முன்னறிவிப்புகளைப் பெறுங்கள். Gemini AI மூலம் தரவு-இயக்கப்படும் முன்னறிவிப்புகளுடன் தகவலறிந்த முடிவுகளை எடுங்கள்.",
    predictButton: "AI முன்னறிவிப்பை உருவாக்கவும்",

    selectCommodity: "பொருளைத் தேர்ந்தெடுக்கவும்",
    selectMarket: "சந்தையைத் தேர்ந்தெடுக்கவும்",
    selectTransaction: "பரிவர்த்தனை வகை",
    selectForecast: "முன்னறிவிப்பு காலம்",
    chooseCrop: "பயிரைத் தேர்ந்தெடுக்கவும்...",
    chooseMarket: "சந்தையைத் தேர்ந்தெடுக்கவும்...",
    selectType: "வகையைத் தேர்ந்தெடுக்கவும்...",
    selectPeriod: "காலத்தைத் தேர்ந்தெடுக்கவும்...",

    buy: "வாங்கு",
    sell: "விற்க",

    day1: "1 நாள்",
    day7: "7 நாட்கள்",
    day14: "14 நாட்கள்",
    day30: "30 நாட்கள்",

    currentPrice: "தற்போதைய விலை",
    liveMarketData: "வானிலை தாக்கத்துடன் நேரடி சந்தை தரவு",

    aiForecasts: "AI-இயக்கப்படும் முன்னறிவிப்புகள்",
    aiForecastsDesc: "துல்லியமான விலை முன்னறிவிப்புகளுக்காக XGBoost மற்றும் LSTM மாதிரிகளுடன் மேம்பட்ட இயந்திர கற்றல்.",
    weatherIntegration: "வானிலை ஒருங்கிணைப்பு",
    weatherIntegrationDesc: "சிறந்த முன்னறிவிப்புகளுக்காக வேளாண் தாக்க மதிப்பெண்ணுடன் நிகழ்நேர வானிலை தரவு பகுப்பாய்வு.",
    multiMarketAnalysis: "பல-சந்தை பகுப்பாய்வு",
    multiMarketAnalysisDesc: "நேரடி AGMARKNET தரவு மற்றும் பிராந்திய நுண்ணறிவுகளுடன் சந்தைகளில் விலைகளை ஒப்பிடுங்கள்.",
    cropDoctor: "AI பயிர் மருத்துவர்",
    cropDoctorDesc: "நோய்களைக் கண்டறிய மற்றும் உடனடியாக சிகிச்சை ஆலோசனையைப் பெற உங்கள் பயிர்களின் புகைப்படங்களைப் பதிவேற்றவும்.",
    cropPlanner: "AI பயிர் திட்டமிடுபவர்",
    cropPlannerDesc:
      "வானிலை மற்றும் சந்தை போக்குகளின் அடிப்படையில் எந்த பயிர்களை நடவு செய்ய வேண்டும் என்பது குறித்த AI பரிந்துரைகளைப் பெறுங்கள்.",

    loading: "ஏற்றுகிறது...",
    refresh: "நேரடி தரவை புதுப்பிக்கவும்",
    reconnect: "மீண்டும் இணைக்கவும்",
    newLabel: "புதியது",

    languageName: "தமிழ்",
  },
  hi: {
    appName: "कृषि मूल्य पूर्वानुमान",
    tagline: "स्मार्ट कृषि मूल्य पूर्वानुमान",
    liveData: "लाइव डेटा",
    offline: "ऑफ़लाइन",

    mainTitle: "कृषि वस्तुओं की कीमतों का पूर्वानुमान लगाएं",
    mainDescription:
      "मौसम विश्लेषण और बाजार अंतर्दृष्टि के साथ सटीक AI-संचालित मूल्य पूर्वानुमान प्राप्त करें। Gemini AI द्वारा संचालित डेटा-संचालित पूर्वानुमानों के साथ सूचित निर्णय लें।",
    predictButton: "AI पूर्वानुमान बनाएं",

    selectCommodity: "वस्तु चुनें",
    selectMarket: "बाजार चुनें",
    selectTransaction: "लेनदेन प्रकार",
    selectForecast: "पूर्वानुमान अवधि",
    chooseCrop: "फसल चुनें...",
    chooseMarket: "बाजार चुनें...",
    selectType: "प्रकार चुनें...",
    selectPeriod: "अवधि चुनें...",

    buy: "खरीदें",
    sell: "बेचें",

    day1: "1 दिन",
    day7: "7 दिन",
    day14: "14 दिन",
    day30: "30 दिन",

    currentPrice: "वर्तमान मूल्य",
    liveMarketData: "मौसम प्रभाव के साथ लाइव बाजार डेटा",

    aiForecasts: "AI-संचालित पूर्वानुमान",
    aiForecastsDesc: "सटीक मूल्य पूर्वानुमान के लिए XGBoost और LSTM मॉडल के साथ उन्नत मशीन लर्निंग।",
    weatherIntegration: "मौसम एकीकरण",
    weatherIntegrationDesc: "बेहतर पूर्वानुमान के लिए कृषि प्रभाव स्कोरिंग के साथ रीयल-टाइम मौसम डेटा विश्लेषण।",
    multiMarketAnalysis: "बहु-बाजार विश्लेषण",
    multiMarketAnalysisDesc: "लाइव AGMARKNET डेटा और क्षेत्रीय अंतर्दृष्टि के साथ बाजारों में कीमतों की तुलना करें।",
    cropDoctor: "AI फसल चिकित्सक",
    cropDoctorDesc: "बीमारियों का पता लगाने और तुरंत उपचार सलाह प्राप्त करने के लिए अपनी फसलों की तस्वीरें अपलोड करें।",
    cropPlanner: "AI फसल योजनाकार",
    cropPlannerDesc: "मौसम और बाजार के रुझान के आधार पर कौन सी फसलें लगाएं, इस पर AI सिफारिशें प्राप्त करें।",

    loading: "लोड हो रहा है...",
    refresh: "लाइव डेटा रिफ्रेश करें",
    reconnect: "पुनः कनेक्ट करें",
    newLabel: "नया",

    languageName: "हिन्दी",
  },
}
