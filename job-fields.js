/* Field catalog shared by the careers page and the admin screen */
window.YG_JOB_FIELDS = [
  { key: 'email', label: 'ইমেইল', type: 'email', ph: 'example@gmail.com' },
  { key: 'address', label: 'বর্তমান ঠিকানা', type: 'text', ph: 'এলাকা, জেলা' },
  { key: 'dob', label: 'জন্ম তারিখ', type: 'date' },
  { key: 'education', label: 'সর্বোচ্চ শিক্ষাগত যোগ্যতা', type: 'select', opts: ['SSC/সমমান', 'HSC/সমমান', 'ডিপ্লোমা', 'স্নাতক (চলমান)', 'স্নাতক', 'স্নাতকোত্তর'] },
  { key: 'institution', label: 'শিক্ষাপ্রতিষ্ঠান ও বিষয়', type: 'text', ph: 'যেমন: ঢাকা কলেজ, হিসাববিজ্ঞান' },
  { key: 'experience', label: 'কাজের অভিজ্ঞতা', type: 'textarea', ph: 'আগে কোথায়, কী কাজ করেছেন (না থাকলে লিখুন "নেই")' },
  { key: 'current_job', label: 'বর্তমান পেশা/প্রতিষ্ঠান', type: 'text' },
  { key: 'expected_salary', label: 'প্রত্যাশিত বেতন (মাসিক)', type: 'text', ph: 'যেমন: ১৫,০০০ টাকা' },
  { key: 'skills', label: 'দক্ষতা', type: 'textarea', ph: 'যেমন: Canva, MS Office, ফেসবুক মার্কেটিং' },
  { key: 'join_date', label: 'কবে থেকে যোগ দিতে পারবেন', type: 'text', ph: 'যেমন: সাথে সাথে / ১ মাস পর' },
  { key: 'fb_link', label: 'ফেসবুক প্রোফাইল লিংক', type: 'url', ph: 'https://facebook.com/…' },
  { key: 'portfolio', label: 'পোর্টফোলিও/কাজের নমুনার লিংক', type: 'url', ph: 'https://…' },
  { key: 'cover', label: 'কেন এই কাজে আগ্রহী? (ছোট করে)', type: 'textarea' },
  { key: 'photo', label: 'আপনার ছবি', type: 'file', accept: 'image/jpeg,image/png,image/webp', max: 2 },
  { key: 'cv', label: 'CV / Resume (PDF বা Word)', type: 'file', accept: '.pdf,.doc,.docx,application/pdf', max: 5 },
  { key: 'certificate', label: 'সার্টিফিকেট (PDF/ছবি)', type: 'file', accept: '.pdf,image/jpeg,image/png', max: 5 },
  { key: 'work_sample', label: 'কাজের নমুনা ফাইল (PDF/ছবি)', type: 'file', accept: '.pdf,image/jpeg,image/png', max: 5 }
];
window.YG_JOB_STATUS = {
  applied: ['📥 আবেদন জমা হয়েছে', '#2563EB'],
  shortlisted: ['⭐ শর্টলিস্ট হয়েছে', '#7C3AED'],
  interview: ['🗓️ ইন্টারভিউয়ের জন্য নির্বাচিত', '#B45309'],
  selected: ['✅ নির্বাচিত', '#15803D'],
  rejected: ['এবার নির্বাচিত হননি', '#64748B']
};
