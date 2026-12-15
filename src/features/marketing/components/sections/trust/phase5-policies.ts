import type { LegalPolicyItem } from "./trust-data";

export const policyRevision = "15 December 2026";

const appearance = {
  bg:"#E3DAF5",ink:"#4A3585",icon:"M6 3h12v18H6zM9 8h6M9 12h6",
};

export const phaseFivePolicies: LegalPolicyItem[] = [
  {
    ...appearance,id:"child",t:"Privacy for learners",short:"Learner privacy",
    plain:["We use your nickname, age group and lesson progress to run your learning space."],
    cl:[
      ["What your grown-up can see","A parent or guardian can see lessons you complete and badges you choose to share. Diary, journal and cycle saving are paused."],
      ["If you need help","Talk to a trusted adult or use Report a concern. Avoid putting your address, school name, private writing or photos in the form."],
      ["Pausing your space","Ask your parent or guardian to review access in Parent Settings. They can stop access and ask separately for deletion."],
    ],
  },
  {
    ...appearance,id:"cookies",t:"Cookies and browser storage",short:"Cookies",
    plain:["Use Cookie settings to manage optional measurement on eligible shopping pages."],
    cl:[
      ["Essential storage","We use browser storage and cookies for functions such as sign-in, cart and privacy choices."],
      ["Optional measurement","See Privacy policy for the tools and events used on eligible shopping pages. Optional marketing measurement is off in learner space."],
    ],
  },
  {
    ...appearance,id:"grievance",t:"Complaints and data requests",short:"Complaints",
    plain:["Use Report a concern to receive a reference and private tracking key."],
    cl:[
      ["Track your request","Use your reference and key on the Contact page. Public tracking shows the status. Keep the key private."],
      ["Privacy requests","Use the privacy option for access, correction, deletion, consent withdrawal or nomination. The support team verifies authority before releasing or changing data."],
      ["Existing orders and older tickets","Contact support@infano.care with your existing reference. Keep payments and privacy requests separate and leave out passwords, PINs and identity documents."],
    ],
  },
  {
    ...appearance,id:"safeguarding",t:"Child safety and reporting",short:"Child safety",
    plain:["For an immediate emergency in India call 112. For child protection help call 1098."],
    cl:[
      ["Report a concern","Select child safety to send your report to the restricted safeguarding queue. The form is for follow-up. Use emergency services for immediate help."],
      ["Share only what is needed","Describe the concern in your own words and give a safe way to reach you. Keep private journals, photos and identity documents out of the form."],
    ],
  },
  {
    ...appearance,id:"content-review",t:"Content review and testimonials",short:"Content review",
    plain:["Use the content report category to flag an error, a claim or a review."],
    cl:[
      ["Education and review","Infano learning content is for education. Named endorsements, clinical claims and testimonials require evidence and permission before publication."],
      ["Corrections","Include the page or lesson title and explain what should be checked. Leave out personal information about the learner."],
    ],
  },
  {
    ...appearance,id:"communications",t:"Your message choices",short:"Messages",
    plain:["Use Parent Settings to change optional WhatsApp and email preferences."],
    cl:[
      ["Service messages","Sign-in codes, receipts and essential updates relate to an account or purchase. Promotions have their own consent choices."],
      ["Opt out","Use Parent Settings to change optional messages. If you need help removing an address or number from optional messages, contact support@infano.care."],
    ],
  },
  {
    ...appearance,id:"privacy-hi",t:"गोपनीयता सूचना",short:"गोपनीयता",
    plain:["इन्फ़ानो को बेरीबर्ड टेक्नोलॉजीज़ प्राइवेट लिमिटेड संचालित करती है।"],
    cl:[
      ["अभिभावक की जानकारी","खाता चलाने, प्रवेश कोड भेजने, सहायता और ऑर्डर के लिए हम नाम, फ़ोन, ईमेल, डिलीवरी का पता और भुगतान की स्थिति का उपयोग करते हैं। भुगतान सेवा अलग से भुगतान संभालती है।"],
      ["विद्यार्थी की जानकारी","खाता बनाने से पहले वयस्क सत्यापन और अभिभावक की सहमति चाहिए। सीखने के लिए हम उपनाम, आयु वर्ग, पाठ और पठन की प्रगति और पुरस्कारों का उपयोग करते हैं। डायरी, जर्नल और मासिक चक्र की जानकारी सहेजना अभी बंद है।"],
      ["साझा करना और हटाना","होस्टिंग, भुगतान, डिलीवरी और सहायता के लिए सेवा प्रदाता जानकारी संभाल सकते हैं। अभिभावक सेटिंग में सहमति वापस लेने पर सीखने की पहुँच बंद होती है। डेटा हटाने का अनुरोध अलग है। ऑर्डर और बिल के रिकॉर्ड अलग रखे जाते हैं।"],
      ["आपके विकल्प","डेटा देखने, ठीक करने, हटाने या प्रतिनिधि नामित करने के लिए शिकायत फ़ॉर्म में गोपनीयता चुनें। सहायता के लिए support@infano.care पर लिखें। वैकल्पिक कुकी और संदेश सेटिंग अलग से बदल सकते हैं।"],
    ],
  },
  {
    ...appearance,id:"refund-hi",t:"रद्दीकरण और धनवापसी",short:"धनवापसी",
    plain:["ऑर्डर की समस्या के लिए रिपोर्ट फ़ॉर्म या अपने ऑर्डर पेज का उपयोग करें।"],
    cl:[
      ["डिजिटल खरीद","ईबुक या डिजिटल कोर्स की धनवापसी का अनुरोध खरीद के सात दिनों के भीतर भेजें। सहायता टीम ऑर्डर की समीक्षा करके लागू शर्तें और अगली कार्रवाई बताएगी।"],
      ["छपी किताबें","भेजने से पहले रद्दीकरण का अनुरोध करें। डिलीवरी के सात दिनों के भीतर बिना इस्तेमाल और बिना खोले सामान की वापसी का अनुरोध करें। खराब या गलत सामान मिलने पर सहायता से संपर्क करें।"],
      ["धनवापसी की स्थिति","ऑर्डर संदर्भ दें और मिलने वाला टिकट संदर्भ सँभालें। फ़ॉर्म में कार्ड नंबर, बैंक विवरण या प्रवेश कोड न लिखें। बंडल, उपहार और नकद भुगतान के अनुरोध की सहायता टीम समीक्षा करेगी।"],
    ],
  },
];
