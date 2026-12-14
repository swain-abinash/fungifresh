import type { ProductDTO } from "@/types";
import type { AppLocale } from "@/i18n/routing";

interface ProductTranslation {
  name: string;
  shortDescription: string;
  categoryName?: string;
  variety?: string;
  species?: string;
}

const PRODUCT_TRANSLATIONS: Record<
  string,
  Partial<Record<AppLocale, ProductTranslation>>
> = {
  "pearl-oyster-mushroom": {
    hi: {
      name: "पर्ल ऑयस्टर मशरूम",
      shortDescription:
        "सुबह कटाई किए गए कोमल और स्वादिष्ट पर्ल ऑयस्टर मशरूम, रोज़मर्रा और रेस्तरां के व्यंजनों के लिए श्रेष्ठ।",
      categoryName: "ताज़ा मशरूम",
      variety: "प्ल्यूरोटस ऑस्ट्रेटस (पर्ल व्हाइट)",
    },
    or: {
      name: "ପର୍ଲ ପାଳ ଛତୁ (ଓଏଷ୍ଟର)",
      shortDescription:
        "ସକାଳେ ଅମଳ ହୋଇଥିବା ନରମ ଓ ସୁସ୍ୱାଦୁ ପର୍ଲ ପାଳ ଛତୁ, ଘରୋଇ ଏବଂ ହୋଟେଲ ରୋଷେଇ ପାଇଁ ଉତ୍ତମ।",
      categoryName: "ତାଜା ଛତୁ",
      variety: "ପ୍ଲୁରେଟସ୍ ଓଷ୍ଟ୍ରିଆଟସ୍",
    },
  },
  "organic-white-button-mushroom": {
    hi: {
      name: "ऑर्गेनिक व्हाइट बटन मशरूम",
      shortDescription:
        "ताज़े, ठोस और रसायन-मुक्त सफेद बटन मशरूम, हर तरह की सब्ज़ी और सूप के लिए उत्तम।",
      categoryName: "ताज़ा मशरूम",
      variety: "एगारिकस बिस्पोरस",
    },
    or: {
      name: "ଜୈବିକ ହ୍ୱାଇଟ୍ ବଟନ୍ ଛତୁ",
      shortDescription:
        "ତାଜା, ଟାଣ ଏବଂ ରାସାୟନିକ-ମୁକ୍ତ ଧଳା ବଟନ୍ ଛତୁ, ଦୈନନ୍ଦିନ ତରକାରୀ ଓ ସୁପ୍ ପାଇଁ ଶ୍ରେଷ୍ଠ।",
      categoryName: "ତାଜା ଛତୁ",
      variety: "ଆଗାରିକସ୍ ବିସ୍ପୋରସ୍",
    },
  },
  "forest-shiitake-mushroom": {
    hi: {
      name: "फॉरेस्ट शिटाके मशरूम",
      shortDescription:
        "लकड़ी के लट्ठों पर उगाए गए भरपूर उमामी स्वाद वाले प्रीमियम शिटाके मशरूम।",
      categoryName: "ताज़ा मशरूम",
      variety: "लेंटिनुला एडोडेस",
    },
    or: {
      name: "ଫରେଷ୍ଟ ଶିଟାକେ ଛତୁ",
      shortDescription:
        "କାଠ ଗଣ୍ଡିରେ ଉତ୍ପାଦିତ ପ୍ରଚୁର ଉମାମି ସ୍ୱାଦଯୁକ୍ତ ପ୍ରିମିୟମ୍ ଶିଟାକେ ଛତୁ।",
      categoryName: "ତାଜା ଛତୁ",
      variety: "ଲେଣ୍ଟିନୁଲା ଏଡୋଡେସ୍",
    },
  },
  "farm-milky-white-mushroom": {
    hi: {
      name: "फार्म मिल्की व्हाइट मशरूम",
      shortDescription:
        "मोटे और मांसल तने वाले उष्णकटिबंधीय मिल्की मशरूम, बिरयानी और ग्रिल के लिए आदर्श।",
      categoryName: "ताज़ा मशरूम",
      variety: "कैलोसाइब इंडिका",
    },
    or: {
      name: "ଫାର୍ମ ମିଲ୍କି ହ୍ୱାଇଟ୍ ଛତୁ",
      shortDescription:
        "ମୋଟା ଏବଂ ମାଂସାଳ ଡେମ୍ଫଯୁକ୍ତ ମିଲ୍କି ଛତୁ, ବିରିୟାନୀ ଏବଂ ତରକାରୀ ପାଇଁ ଅତ୍ୟନ୍ତ ଉପଯୋଗୀ।",
      categoryName: "ତାଜା ଛତୁ",
      variety: "କାଲୋସାଇବ୍ ଇଣ୍ଡିକା",
    },
  },
  "sun-dried-oyster-slices": {
    hi: {
      name: "धूप में सूखे ऑयस्टर मशरूम स्लाइस",
      shortDescription:
        "धीमी धूप में सुखाए गए ऑर्गेनिक ऑयस्टर मशरूम, 6 महीने की लंबी शेल्फ लाइफ और सूप के लिए तैयार।",
      categoryName: "सूखा मशरूम",
      variety: "निर्जलित प्ल्यूरोटस ऑस्ट्रेटस",
    },
    or: {
      name: "ଖରାରେ ଶୁଖା ପାଳ ଛତୁ ଖଣ୍ଡ",
      shortDescription:
        "ସୌର ତାପରେ ଶୁଖାଯାଇଥିବା ଜୈବିକ ପାଳ ଛତୁ, ୬ ମାସ ପର୍ଯ୍ୟନ୍ତ ସୁରକ୍ଷିତ ଏବଂ ସୁପ୍ ଓ ତରକାରୀ ପାଇଁ ପ୍ରସ୍ତୁତ।",
      categoryName: "ଶୁଖିଲା ଛତୁ",
      variety: "ଶୁଖିଲା ପ୍ଲୁରେଟସ୍ ଓଷ୍ଟ୍ରିଆଟସ୍",
    },
  },
  "dehydrated-shiitake-caps": {
    hi: {
      name: "निर्जलित शिटाके गॉरमेट कैप्स",
      shortDescription:
        "गहरे स्वाद वाले सूखे शिटाके मशरूम कैप्स, गरम पानी में भिगोकर किसी भी व्यंजन में उपयोग करें।",
      categoryName: "सूखा मशरूम",
      variety: "निर्जलित लेंटिनुला एडोडेस",
    },
    or: {
      name: "ଶୁଖିଲା ଶିଟାକେ ଗୌରମେଟ୍ କ୍ୟାପ୍",
      shortDescription:
        "ଗଭୀର ସ୍ୱାଦଯୁକ୍ତ ଶୁଖିଲା ଶିଟାକେ ଛତୁ, ଗରମ ପାଣିରେ ଭିଜାଇ ବିଭିନ୍ନ ବ୍ୟଞ୍ଜନରେ ବ୍ୟବହାର କରନ୍ତୁ।",
      categoryName: "ଶୁଖିଲା ଛତୁ",
      variety: "ଶୁଖିଲା ଲେଣ୍ଟିନୁଲା ଏଡୋଡେସ୍",
    },
  },
  "fresh-river-rohu": {
    hi: {
      name: "ताज़ी नदी रोहू मछली",
      shortDescription:
        "स्वच्छ मीठे पानी के तालाब से ग्रेड-ए रोहू मछली, बर्फ में ठंडी और फॉर्मेलिन-मुक्त डिलीवरी।",
      categoryName: "मीठे पानी की मछली",
      species: "लेबियो रोहिता",
    },
    or: {
      name: "ତାଜା ନଦୀ ରୋହି ମାଛ",
      shortDescription:
        "ସ୍ୱଚ୍ଛ ମଧୁର ଜଳ ପୋଖରୀରୁ ଗ୍ରେଡ୍-ଏ ରୋହି ମାଛ, ବରଫରେ ଥଣ୍ଡା ଏବଂ ଫର୍ମାଲିନ୍-ମୁକ୍ତ ଯୋଗାଣ।",
      categoryName: "ମଧୁର ଜଳ ମାଛ",
      species: "ଲାବିଓ ରୋହିତା",
    },
  },
  "prime-freshwater-katla": {
    hi: {
      name: "प्राइम ताज़ी कतला मछली",
      shortDescription:
        "रसीली और स्वादिष्ट जंबो कतला, पारंपरिक करी और पारिवारिक दावतों के लिए बेहतरीन।",
      categoryName: "मीठे पानी की मछली",
      species: "कतला कतला",
    },
    or: {
      name: "ପ୍ରାଇମ୍ ତାଜା ଭାକୁର ମାଛ",
      shortDescription:
        "ସୁସ୍ୱାଦୁ ଜମ୍ବୋ ଭାକୁର ମାଛ, ପାରମ୍ପରିକ ମାଛ ତରକାରୀ ଏବଂ ଭୋଜି ପାଇଁ ଉତ୍କୃଷ୍ଟ।",
      categoryName: "ମଧୁର ଜଳ ମାଛ",
      species: "କାଟଲା କାଟଲା",
    },
  },
  "freshwater-tilapia-fillets": {
    hi: {
      name: "बोनलेस तिलापिया फिलेट्स",
      shortDescription:
        "हड्डी-रहित और त्वचा-रहित ताज़ी तिलापिया फिलेट्स, ग्रिलिंग और हाई-प्रोटीन भोजन के लिए तैयार।",
      categoryName: "मीठे पानी की मछली",
      species: "ओरियोक्रोमिस निलोटिकस",
    },
    or: {
      name: "ବୋନଲେସ୍ ତିଲାପିଆ ଫିଲେଟ୍",
      shortDescription:
        "କଣ୍ଟା-ମୁକ୍ତ ତାଜା ତିଲାପିଆ ମାଛ ଫିଲେଟ୍, ପ୍ୟାନ୍-ଫ୍ରାଏ ଏବଂ ସୁସ୍ଥ ଖାଦ୍ୟ ପାଇଁ ପ୍ରସ୍ତୁତ।",
      categoryName: "ମଧୁର ଜଳ ମାଛ",
      species: "ଓରିଓକ୍ରୋମିସ୍ ନିଲୋଟିକସ୍",
    },
  },
  "river-pangasius-steaks": {
    hi: {
      name: "नदी पंगासियस स्टेक्स",
      shortDescription:
        "मुलायम सफेद मांस वाले पंगासियस स्टेक्स, फ्राई और करी के लिए समान आकार में कटे हुए।",
      categoryName: "मीठे पानी की मछली",
      species: "पंगासियानोडॉन हाइपोफ्थाल्मस",
    },
    or: {
      name: "ନଦୀ ପାଙ୍ଗାସିଅସ୍ ଷ୍ଟେକ୍",
      shortDescription:
        "ନରମ ଧଳା ମାଂସଯୁକ୍ତ ପାଙ୍ଗାସିଅସ୍ ମାଛ ଖଣ୍ଡ, ଭଜା ଏବଂ ତରକାରୀ ପାଇଁ ସମାନ ଆକାରରେ କଟା।",
      categoryName: "ମଧୁର ଜଳ ମାଛ",
      species: "ପାଙ୍ଗାସିଆନୋଡନ୍ ହାଇପୋଫଥାଲମସ୍",
    },
  },
  "organic-microgreens-farm-box": {
    hi: {
      name: "ऑर्गेनिक माइक्रोग्रीन्स और वर्मीकम्पोस्ट पैक",
      shortDescription:
        "फंगीफ्रेश की आगामी जैविक कृषि श्रृंखला — ताज़े माइक्रोग्रीन्स और मशरूम खाद का मिश्रण।",
      categoryName: "भविष्य की जैविक कृषि",
      variety: "जैविक कृषि विस्तार",
    },
    or: {
      name: "ଜୈବିକ ମାଇକ୍ରୋଗ୍ରୀନ୍ସ ଏବଂ ଭର୍ମିକମ୍ପୋଷ୍ଟ ପ୍ୟାକ୍",
      shortDescription:
        "ଫଙ୍ଗିଫ୍ରେଶ୍ ର ଆଗାମୀ ଜୈବିକ କୃଷି ଶୃଙ୍ଖଳା — ତାଜା ମାଇକ୍ରୋଗ୍ରୀନ୍ସ ଏବଂ ଛତୁ ଖତ ପ୍ୟାକ୍।",
      categoryName: "ଭବିଷ୍ୟତର ଜୈବିକ କୃଷି",
      variety: "ଜୈବିକ କୃଷି ବିସ୍ତାର",
    },
  },
  "odisha-palachatu-paddy-straw-mushroom": {
    hi: {
      name: "ओडिशा पालाछतु (धान पुआल मशरूम)",
      shortDescription:
        "सुनहरे धान के पुआल पर उगाया गया प्रामाणिक ओडिशा पालाछतु — पारंपरिक करी और छतु बेसरा के लिए प्रसिद्ध।",
      categoryName: "ताज़ा मशरूम",
      variety: "वॉल्वैरिएला वॉल्वेसिया (पालाछतु)",
    },
    or: {
      name: "ଓଡ଼ିଶା ପାଳ ଛତୁ (Palachatu)",
      shortDescription:
        "ସୁନେଲି ନଡ଼ା ବେଡ୍ ରେ ଉତ୍ପାଦିତ ଅସଲି ଓଡ଼ିଶା ପାଳ ଛତୁ — ଛତୁ ବେସର, ରାଇ ଓ ତରକାରୀ ପାଇଁ ସର୍ବୋତ୍ତମ।",
      categoryName: "ତାଜା ଛତୁ",
      variety: "ଭଲଭାରିଏଲା ଭଲଭାସିଆ (ପାଳ ଛତୁ)",
    },
  },
  "cremini-brown-button-mushroom": {
    hi: {
      name: "क्रेमिनी ब्राउन बटन मशरूम",
      shortDescription:
        "मज़बूत और गहरे स्वाद वाले भूरे बटन मशरूम — तंदूर, भुनाई और गाढ़ी ग्रेवी के लिए उत्तम।",
      categoryName: "ताज़ा मशरूम",
      variety: "एगारिकस बिस्पोरस (क्रेमिनी बटन)",
    },
    or: {
      name: "କ୍ରେମିନି ବ୍ରାଉନ୍ ବଟନ୍ ଛତୁ",
      shortDescription:
        "ଟାଣ ଏବଂ ଗଭୀର ସ୍ୱାଦଯୁକ୍ତ ବାଦାମୀ ବଟନ୍ ଛତୁ — ଭଜା, ତନ୍ଦୁର ଓ ମସଲା ତରକାରୀ ପାଇଁ ଉତ୍ତମ।",
      categoryName: "ତାଜା ଛତୁ",
      variety: "ଆଗାରିକସ୍ ବିସ୍ପୋରସ୍ (ବଟନ୍ ଛତୁ)",
    },
  },
  "odisha-grey-oyster-dhingri": {
    hi: {
      name: "ओडिशा ढिंगरी ग्रे ऑयस्टर मशरूम",
      shortDescription:
        "धान के पुआल पर उगाए गए ताज़े ढिंगरी ऑयस्टर मशरूम — उच्च प्रोटीन और झटपट पकने वाले।",
      categoryName: "ताज़ा मशरूम",
      variety: "प्ल्यूरोटस सेजर-काजू (ढिंगरी)",
    },
    or: {
      name: "ଓଡ଼ିଶା ଢିଙ୍ଗିରି ପାଳ ଛତୁ",
      shortDescription:
        "ନଡ଼ା ବ୍ୟାଗ୍ ରେ ଉତ୍ପାଦିତ ପ୍ରୋଟିନ୍-ଭରପୂର ଢିଙ୍ଗିରି ଓଏଷ୍ଟର ଛତୁ — ଦୈନନ୍ଦିନ ରୋଷେଇ ପାଇଁ।",
      categoryName: "ତାଜା ଛତୁ",
      variety: "ପ୍ଲୁରେଟସ୍ ସାଜୋର-କାଜୁ (ଢିଙ୍ଗିରି)",
    },
  },
  "sun-dried-odisha-palachatu": {
    hi: {
      name: "धूप में सूखा ओडिशा पालाछतु",
      shortDescription:
        "सौर ऊर्जा से सुखाया गया ओडिशा पालाछतु — 15 मिनट गुनगुने पानी में भिगोकर साल भर स्वाद लें।",
      categoryName: "सूखा मशरूम",
      variety: "निर्जलित वॉल्वैरिएला वॉल्वेसिया",
    },
    or: {
      name: "ଶୁଖିଲା ଓଡ଼ିଶା ପାଳ ଛତୁ (Sukha Palachatu)",
      shortDescription:
        "ସୌର ତାପରେ ଶୁଖାଯାଇଥିବା ଅସଲି ଓଡ଼ିଶା ପାଳ ଛତୁ — ୧୫ ମିନିଟ୍ ଗରମ ପାଣିରେ ଭିଜାଇ ବର୍ଷସାରା ବ୍ୟବହାର କରନ୍ତୁ।",
      categoryName: "ଶୁଖିଲା ଛତୁ",
      variety: "ଶୁଖିଲା ପାଳ ଛତୁ",
    },
  },
  "lions-mane-gourmet-mushroom": {
    hi: {
      name: "लायंस मेन गॉरमेट मशरूम",
      shortDescription:
        "दुर्लभ और पौष्टिक सफेद लायंस मेन मशरूम — मस्तिष्क स्वास्थ्य और शानदार स्वाद के लिए प्रसिद्ध।",
      categoryName: "ताज़ा मशरूम",
      variety: "हेरिकियम एरिनेसियस",
    },
    or: {
      name: "ଲାୟନ୍ସ ମେନ୍ ଗୌରମେଟ୍ ଛତୁ",
      shortDescription:
        "ବିରଳ ଓ ସ୍ୱାସ୍ଥ୍ୟକର ଧଳା ଲାୟନ୍ସ ମେନ୍ ଛତୁ — ମସ୍ତିଷ୍କ ସ୍ୱାସ୍ଥ୍ୟ ଏବଂ ଉତ୍କୃଷ୍ଟ ସ୍ୱାଦ ପାଇଁ।",
      categoryName: "ତାଜା ଛତୁ",
      variety: "ହେରିସିଅମ୍ ଏରିନାସିଅସ୍",
    },
  },
  "king-oyster-mushroom": {
    hi: {
      name: "किंग ऑयस्टर मशरूम",
      shortDescription:
        "मोटे और मांसल तने वाले किंग ऑयस्टर मशरूम — ग्रिलिंग, टिक्का और स्टर-फ्राई के लिए श्रेष्ठ।",
      categoryName: "ताज़ा मशरूम",
      variety: "प्ल्यूरोटस एरिंगी",
    },
    or: {
      name: "କିଙ୍ଗ୍ ଓଏଷ୍ଟର ଛତୁ",
      shortDescription:
        "ମୋଟା ଓ ମାଂସାଳ ଡେମ୍ଫଯୁକ୍ତ କିଙ୍ଗ୍ ଓଏଷ୍ଟର ଛତୁ — ଗ୍ରିଲ୍, ଟିକ୍କା ଏବଂ ଭଜା ପାଇଁ ଶ୍ରେଷ୍ଠ।",
      categoryName: "ତାଜା ଛତୁ",
      variety: "ପ୍ଲୁରେଟସ୍ ଏରିଙ୍ଗି",
    },
  },
  "pink-rose-oyster-mushroom": {
    hi: {
      name: "पिंक रोज़ ऑयस्टर मशरूम",
      shortDescription:
        "ओडिशा की प्राकृतिक नमी में उगाए गए चमकीले गुलाबी ऑयस्टर मशरूम।",
      categoryName: "ताज़ा मशरूम",
      variety: "प्ल्यूरोटस ड्जामोर (पिंक)",
    },
    or: {
      name: "ପିଙ୍କ୍ ରୋଜ୍ ଓଏଷ୍ଟର ଛତୁ",
      shortDescription:
        "ଓଡ଼ିଶାର ଉଷ୍ମ ଜଳବାୟୁରେ ଉତ୍ପାଦିତ ଉଜ୍ଜ୍ୱଳ ଗୋଲାପୀ ଓଏଷ୍ଟର ଛତୁ।",
      categoryName: "ତାଜା ଛତୁ",
      variety: "ପ୍ଲୁରେଟସ୍ ଜାମୋର୍ (ଗୋଲାପୀ)",
    },
  },
  "organic-oyster-mushroom-powder": {
    hi: {
      name: "ऑर्गेनिक ऑयस्टर मशरूम पाउडर",
      shortDescription:
        "100% शुद्ध धूप में सूखे ऑयस्टर मशरूम का प्रोटीन और उमामी सुपरफूड पाउडर।",
      categoryName: "सूखा मशरूम",
      variety: "पिसा हुआ प्ल्यूरोटस ऑस्ट्रेटस",
    },
    or: {
      name: "ଜୈବିକ ଓଏଷ୍ଟର ଛତୁ ପାଉଡର୍",
      shortDescription:
        "୧୦୦% ଶୁଦ୍ଧ ଖରାରେ ଶୁଖା ପାଳ ଛତୁ ପ୍ରୋଟିନ୍ ଏବଂ ସୁପରଫୁଡ୍ ପାଉଡର୍।",
      categoryName: "ଶୁଖିଲା ଛତୁ",
      variety: "ଛତୁ ପାଉଡର୍",
    },
  },
};

export function localizeProduct(product: ProductDTO, locale: string): ProductDTO {
  if (locale === "en") return product;
  const loc = locale as AppLocale;
  const entry = PRODUCT_TRANSLATIONS[product.slug]?.[loc];
  if (!entry) return product;

  return {
    ...product,
    name: entry.name,
    shortDescription: entry.shortDescription,
    categoryName: entry.categoryName ?? product.categoryName,
    variety: entry.variety ?? product.variety,
    species: entry.species ?? product.species,
  };
}
