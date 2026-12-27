/* Field catalog shared by the Join Our Team page (English by default, Bangla on /bn/) and the admin screen (label = Bangla) */
window.YG_JOB_FIELDS = [
  { key: 'email', label: 'ইমেইল', en: 'Email', type: 'email', ph: 'example@gmail.com' },
  { key: 'address', label: 'বর্তমান ঠিকানা', en: 'Present address', type: 'text', ph: 'Area, District', phbn: 'এলাকা, জেলা' },
  { key: 'dob', label: 'জন্ম তারিখ', en: 'Date of birth', type: 'date' },
  { key: 'education', label: 'সর্বোচ্চ শিক্ষাগত যোগ্যতা', en: 'Highest education', type: 'select', opts: ['SSC / Equivalent', 'HSC / Equivalent', 'Diploma', "Bachelor's (ongoing)", "Bachelor's", "Master's"], optsbn: ['এসএসসি/সমমান', 'এইচএসসি/সমমান', 'ডিপ্লোমা', 'স্নাতক (চলমান)', 'স্নাতক', 'স্নাতকোত্তর'] },
  { key: 'institution', label: 'শিক্ষাপ্রতিষ্ঠান ও বিষয়', en: 'Institution & subject', type: 'text', ph: 'e.g. Dhaka College, Accounting', phbn: 'যেমন: ঢাকা কলেজ, হিসাববিজ্ঞান' },
  { key: 'experience', label: 'কাজের অভিজ্ঞতা', en: 'Work experience', type: 'textarea', ph: 'Where you worked and what you did (write "None" if not applicable)', phbn: 'আগে কোথায়, কী কাজ করেছেন (না থাকলে লিখুন "নেই")' },
  { key: 'current_job', label: 'বর্তমান পেশা/প্রতিষ্ঠান', en: 'Current occupation / employer', type: 'text' },
  { key: 'expected_salary', label: 'প্রত্যাশিত বেতন (মাসিক)', en: 'Expected salary (monthly)', type: 'text', ph: 'e.g. BDT 15,000', phbn: 'যেমন: ১৫,০০০ টাকা' },
  { key: 'skills', label: 'দক্ষতা', en: 'Skills', type: 'textarea', ph: 'e.g. Canva, MS Office, Facebook marketing', phbn: 'যেমন: Canva, MS Office, ফেসবুক মার্কেটিং' },
  { key: 'join_date', label: 'কবে থেকে যোগ দিতে পারবেন', en: 'When can you join?', type: 'text', ph: 'e.g. Immediately / after 1 month', phbn: 'যেমন: সাথে সাথে / ১ মাস পর' },
  { key: 'fb_link', label: 'ফেসবুক প্রোফাইল লিংক', en: 'Facebook profile link', type: 'url', ph: 'https://facebook.com/…' },
  { key: 'portfolio', label: 'পোর্টফোলিও/কাজের নমুনার লিংক', en: 'Portfolio / work sample link', type: 'url', ph: 'https://…' },
  { key: 'cover', label: 'কেন এই কাজে আগ্রহী? (ছোট করে)', en: 'Why are you interested in this role? (briefly)', type: 'textarea' },
  { key: 'photo', label: 'আপনার ছবি', en: 'Your photo', type: 'file', accept: 'image/jpeg,image/png,image/webp', max: 2 },
  { key: 'cv', label: 'CV / Resume (PDF বা Word)', en: 'CV / Resume (PDF or Word)', type: 'file', accept: '.pdf,.doc,.docx,application/pdf', max: 5 },
  { key: 'certificate', label: 'সার্টিফিকেট (PDF/ছবি)', en: 'Certificate (PDF / image)', type: 'file', accept: '.pdf,image/jpeg,image/png', max: 5 },
  { key: 'work_sample', label: 'কাজের নমুনা ফাইল (PDF/ছবি)', en: 'Work sample file (PDF / image)', type: 'file', accept: '.pdf,image/jpeg,image/png', max: 5 }
];
window.YG_JOB_STATUS = {
  applied: ['📥 আবেদন জমা হয়েছে', '#2563EB', '📥 Application received'],
  shortlisted: ['⭐ শর্টলিস্ট হয়েছে', '#7C3AED', '⭐ Shortlisted'],
  interview: ['🗓️ ইন্টারভিউয়ের জন্য নির্বাচিত', '#B45309', '🗓️ Selected for interview'],
  selected: ['✅ নির্বাচিত', '#15803D', '✅ Selected'],
  rejected: ['এবার নির্বাচিত হননি', '#64748B', 'Not selected this time']
};
