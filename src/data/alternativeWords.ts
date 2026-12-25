import type { Category, Difficulty, WordEntry } from '../types/game';
import { getWordsForDifficulty } from '../utils/gameLogic';

/**
 * Curated context clusters per built-in category ID.
 * Every string listed inside a cluster MUST be an exact word entry from that same category
 * in `src/data/words.ts` so alternatives are always valid entries from the selected category.
 */
export const SAME_CATEGORY_CLUSTERS: Record<string, ReadonlyArray<readonly string[]>> = {
  'indian-movies': [
    // College, youth & friendship dramas
    [
      '3 Idiots',
      'Zindagi Na Milegi Dobara',
      'Yeh Jawaani Hai Deewani',
      'Dil Chahta Hai',
      'Rang De Basanti',
      'Taare Zameen Par',
      'Udaan',
      'Rockstar',
    ],
    // Classic romance & family blockbusters
    [
      'Dilwale Dulhania Le Jayenge',
      'Kabhi Khushi Kabhie Gham',
      'Kuch Kuch Hota Hai',
      'Kal Ho Naa Ho',
      'Jab We Met',
      'Om Shanti Om',
      'Barfi!',
      'The Lunchbox',
    ],
    // Comedy & feel-good hits
    ['Hera Pheri', 'Munna Bhai M.B.B.S.', 'PK', '3 Idiots', 'Chennai Express'],
    // Sports, inspirational & social dramas
    ['Dangal', 'Lagaan', 'Chak De! India', 'Swades', 'Bajrangi Bhaijaan', 'Queen'],
    // Action, period & mass entertainers
    ['Sholay', 'Chennai Express', 'Bajrangi Bhaijaan', 'Sardar Udham', 'Rang De Basanti'],
    // Crime, thrillers & intense cinema
    ['Gangs of Wasseypur', 'Andhadhun', 'Drishyam', 'Tumbbad', 'Haider', 'Masaan', 'Udaan'],
  ],

  'bollywood-celebrities': [
    // Iconic male superstars (Khans & 90s legends)
    [
      'Shah Rukh Khan',
      'Salman Khan',
      'Aamir Khan',
      'Amitabh Bachchan',
      'Akshay Kumar',
      'Ajay Devgn',
      'Saif Ali Khan',
      'Sanjay Dutt',
    ],
    // Contemporary Bollywood leading heroes
    ['Ranbir Kapoor', 'Ranveer Singh', 'Hrithik Roshan', 'Vicky Kaushal', 'Kartik Aaryan', 'Shahid Kapoor'],
    // Pan-India & regional cinema superstars (paired with easy/medium box-office icons)
    ['Rajinikanth', 'Allu Arjun', 'Prabhas', 'Amitabh Bachchan', 'Shah Rukh Khan'],
    // Leading Bollywood actresses
    [
      'Deepika Padukone',
      'Priyanka Chopra',
      'Alia Bhatt',
      'Kareena Kapoor',
      'Katrina Kaif',
      'Aishwarya Rai',
      'Anushka Sharma',
      'Kriti Sanon',
      'Madhuri Dixit',
      'Vidya Balan',
    ],
    // Critically acclaimed / indie stars
    ['Vidya Balan', 'Tabu', 'Konkona Sen Sharma', 'Alia Bhatt', 'Deepika Padukone', 'Madhuri Dixit'],
    // Filmmakers & iconic producers/creators
    ['Karan Johar', 'Sanjay Leela Bhansali', 'Zoya Akhtar', 'S.S. Rajamouli', 'Imtiaz Ali', 'Shah Rukh Khan', 'Aamir Khan'],
  ],

  'indian-cricketers': [
    // Modern white-ball & Test batting stars
    ['Virat Kohli', 'Rohit Sharma', 'Shikhar Dhawan', 'KL Rahul', 'Shubman Gill', 'Suryakumar Yadav', 'Smriti Mandhana'],
    // Wicketkeeper-batters & finishers
    ['MS Dhoni', 'Rishabh Pant', 'KL Rahul', 'Sanju Samson', 'Suresh Raina'],
    // Batting legends across eras
    [
      'Sachin Tendulkar',
      'Sunil Gavaskar',
      'Rahul Dravid',
      'Sourav Ganguly',
      'Virender Sehwag',
      'Gautam Gambhir',
      'VVS Laxman',
      'Ajinkya Rahane',
    ],
    // Fast bowlers
    ['Jasprit Bumrah', 'Zaheer Khan', 'Mohammed Shami', 'Kapil Dev', 'Javagal Srinath', 'Hardik Pandya'],
    // Spinners
    ['Anil Kumble', 'Harbhajan Singh', 'Ravichandran Ashwin', 'Yuzvendra Chahal', 'Ravindra Jadeja'],
    // All-rounders
    ['Hardik Pandya', 'Ravindra Jadeja', 'Yuvraj Singh', 'Kapil Dev', 'Ravichandran Ashwin', 'Suresh Raina'],
    // Women's cricket icons
    ['Smriti Mandhana', 'Mithali Raj', 'Harmanpreet Kaur', 'Jhulan Goswami'],
  ],

  'indian-food': [
    // Street chaat & crispy snacks
    ['Pani Puri', 'Samosa', 'Pav Bhaji', 'Vada Pav', 'Bhel Puri', 'Momos', 'Misal Pav', 'Chole Bhature'],
    // South Indian tiffin
    ['Masala Dosa', 'Idli Sambar', 'Medu Vada', 'Appam'],
    // Rich curries, tandoor & biryanis
    ['Butter Chicken', 'Biryani', 'Paneer Tikka', 'Dal Makhani', 'Palak Paneer'],
    // Hearty breads, regional staples & light snacks
    [
      'Rajma Chawal',
      'Chole Bhature',
      'Tandoori Roti',
      'Aloo Paratha',
      'Litti Chokha',
      'Dal Baati Churma',
      'Poha',
      'Dhokla',
      'Khakhra',
      'Misal Pav',
    ],
    // Mithai & festive desserts
    [
      'Gulab Jamun',
      'Jalebi',
      'Rasmalai',
      'Kaju Katli',
      'Rasgulla',
      'Ghevar',
      'Puran Poli',
      'Shahi Tukda',
      'Modak',
    ],
    // Classic beverages paired with tea-time snacks
    ['Masala Chai', 'Lassi', 'Samosa', 'Poha'],
  ],

  'indian-cities': [
    // Tier-1 metros & tech hubs
    ['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad'],
    // Rapidly growing urban & industrial centers
    ['Pune', 'Ahmedabad', 'Chandigarh', 'Lucknow', 'Surat', 'Indore', 'Bhopal', 'Nagpur', 'Bhubaneswar'],
    // Royal & architectural heritage cities
    ['Jaipur', 'Udaipur', 'Agra', 'Jodhpur', 'Mysuru', 'Madurai', 'Varanasi'],
    // Sacred & temple towns
    ['Varanasi', 'Amritsar', 'Rishikesh', 'Madurai', 'Udaipur'],
    // Coastal & beach destinations
    ['Goa', 'Kochi', 'Pondicherry', 'Chennai', 'Mumbai'],
    // Mountains, hill stations & Northeast hubs
    ['Shimla', 'Manali', 'Darjeeling', 'Shillong', 'Gangtok', 'Guwahati', 'Leh', 'Udaipur'],
  ],

  'indian-memes': [
    // Bollywood & movie dialogue memes
    [
      'Yeh Baburao Ka Style Hai',
      'Seh Lenge Thoda',
      'Abba Nahi Manenge',
      'Choti Bacchi Ho Kya',
      'Paisa Hi Paisa Hoga',
      'Utha Le Re Baba',
      'Control Uday Control',
      'Arey Kehna Kya Chahte Ho',
      'Gajab Bezzati Hai',
    ],
    // Show & character meme icons
    [
      'Jethalal',
      'Babu Bhaiya',
      'Mirzapur Kaleen Bhaiya',
      'Panchayat Lauki',
      'Rasode Mein Kaun Tha',
      'Chin Tapak Dum Dum',
    ],
    // Viral internet clips, audio trends & phrases
    [
      'Binod',
      'Pawri Ho Rahi Hai',
      'Moye Moye',
      'Aayein Baigan',
      'Khatam Tata Bye Bye',
      'Jal Lijiye',
      'Kya Karu Main Mar Jau',
      'Gaddari Karbe',
      'Chai Peelo Friends',
      'Land Kara De',
      'Maaro Mujhe Maaro',
      'Ye Bik Gayi Hai Gormint',
      'Bolna Aunty Aau Kya',
      'Aap Chronology Samajhiye',
      'Gajab Bezzati Hai',
    ],
    // Viral creators & meme personalities
    ['Hindustani Bhau', 'Puneet Superstar', 'Chaiwala Dolly', 'Jethalal', 'Babu Bhaiya'],
  ],

  'indian-tv-shows': [
    // Sitcoms & comedy serials
    [
      'Taarak Mehta Ka Ooltah Chashmah',
      'Sarabhai vs Sarabhai',
      'Khichdi',
      'Bhabiji Ghar Par Hain',
      'F.I.R.',
      'Dekh Bhai Dekh',
      'Office Office',
    ],
    // Reality, quiz, talent & talk shows
    [
      'Kaun Banega Crorepati',
      'Bigg Boss',
      'Kapil Sharma Show',
      'Shark Tank India',
      'Indian Idol',
      'Roadies',
      'Splitsvilla',
      'MasterChef India',
      'Koffee with Karan',
      'Dance India Dance',
      'Boogie Woogie',
      'Takeshis Castle Hindi',
    ],
    // Crime, suspense, horror & action classics
    ['C.I.D.', 'Crime Patrol', 'Aahat', 'Bigg Boss'],
    // Epics & classic Doordarshan nostalgia
    ['Ramayan', 'Mahabharat', 'Malgudi Days', 'Shaktimaan', 'Dekh Bhai Dekh'],
    // Iconic daily family soaps
    ['Kyunki Saas Bhi Kabhi Bahu Thi', 'Kasautii Zindagii Kay', 'Saath Nibhaana Saathiya'],
    // 90s/2000s kids fantasy & superhero TV
    ['Shaktimaan', 'Shakalaka Boom Boom', 'Son Pari', 'Shararat', 'Ramayan'],
  ],

  'indian-brands': [
    // Everyday food, beverage & FMCG staples
    ['Amul', 'Parle-G', 'Maggi', 'Haldiram', 'Dabur', 'Patanjali', 'Paper Boat', 'Bira 91'],
    // Delivery & quick commerce apps
    ['Zomato', 'Swiggy', 'Zepto', 'Blinkit'],
    // Consumer internet, D2C & fintech
    ['Flipkart', 'Paytm', 'PhonePe', 'Nykaa', 'boAt', 'Lenskart', 'Cred', 'Zerodha', 'Chumbak'],
    // Telecom & industrial conglomerates
    ['Tata', 'Reliance Jio', 'Airtel', 'Mahindra', 'Bajaj', 'Asian Paints'],
    // Automobiles & two-wheelers
    ['Royal Enfield', 'Maruti Suzuki', 'Mahindra', 'Bajaj', 'Tata'],
    // Home, fashion, adhesive & personal care
    ['Fevicol', 'Tanishq', 'Asian Paints', 'Fabindia', 'Boroline', 'Nirma', 'Dabur', 'Patanjali', 'Tata'],
  ],

  'indian-web-series': [
    // Crime, gangster & police thrillers
    [
      'Mirzapur',
      'Sacred Games',
      'Paatal Lok',
      'Delhi Crime',
      'Asur',
      'Breathe',
      'Kohrra',
      'Undekhi',
      'Tabbar',
      'Guns & Gulaabs',
    ],
    // Espionage, scams & high-stakes dramas
    [
      'The Family Man',
      'Scam 1992',
      'Farzi',
      'Special OPS',
      'Rocket Boys',
      'Jamtara',
      'The Railway Men',
      'Kaala Paani',
      'Aarya',
    ],
    // TVF, student & family slice-of-life
    [
      'Panchayat',
      'Kota Factory',
      'Gullak',
      'Aspirants',
      'TVF Pitchers',
      'Permanent Roommates',
      'Tripling',
      'Hostel Daze',
    ],
    // Urban romance, lifestyle & period dramas
    ['Made in Heaven', 'Bandish Bandits', 'Mismatched', 'Four More Shots Please', 'Jubilee', 'Gullak', 'Kota Factory'],
  ],

  'indian-songs-singers': [
    // Male playback voices
    ['Arijit Singh', 'Atif Aslam', 'Sonu Nigam', 'KK', 'Udit Narayan', 'Shankar Mahadevan'],
    // Female playback voices
    ['Shreya Ghoshal', 'Sunidhi Chauhan', 'Lata Mangeshkar', 'Alka Yagnik', 'Neha Kakkar', 'Asha Bhosle'],
    // Golden era legends
    ['Lata Mangeshkar', 'Kishore Kumar', 'Mohammed Rafi', 'Asha Bhosle', 'Udit Narayan', 'Alka Yagnik'],
    // Composers, producers & musical maestros
    ['A.R. Rahman', 'Pritam', 'Vishal-Shekhar', 'Amit Trivedi', 'Shankar Mahadevan', 'Nucleya', 'Sonu Nigam', 'Arijit Singh'],
    // Punjabi, hip-hop & indie artists
    ['Diljit Dosanjh', 'Badshah', 'Yo Yo Honey Singh', 'AP Dhillon', 'Karan Aujla', 'Prateek Kuhad', 'Divine', 'Nucleya'],
    // Iconic Bollywood songs
    ['Chaiyya Chaiyya', 'Jai Ho', 'Tum Hi Ho', 'Naatu Naatu', 'Kesariya', 'Kajra Re', 'Kal Ho Naa Ho', 'Kun Faya Kun'],
  ],

  'indian-politicians': [
    // Historic statesmen & Prime Ministers
    [
      'Mahatma Gandhi',
      'Jawaharlal Nehru',
      'Atal Bihari Vajpayee',
      'Indira Gandhi',
      'A.P.J. Abdul Kalam',
      'B.R. Ambedkar',
      'Sardar Vallabhbhai Patel',
      'Manmohan Singh',
      'Lal Bahadur Shastri',
      'Subhas Chandra Bose',
      'Pranab Mukherjee',
    ],
    // National leaders, MPs & Union ministers
    [
      'Narendra Modi',
      'Rahul Gandhi',
      'Amit Shah',
      'Sonia Gandhi',
      'Shashi Tharoor',
      'Nitin Gadkari',
      'S. Jaishankar',
      'Nirmala Sitharaman',
      'Asaduddin Owaisi',
      'Lalu Prasad Yadav',
    ],
    // Chief Ministers & regional leaders
    [
      'Arvind Kejriwal',
      'Mamata Banerjee',
      'Yogi Adityanath',
      'Nitish Kumar',
      'Sharad Pawar',
      'Uddhav Thackeray',
      'Akhilesh Yadav',
      'M.K. Stalin',
      'Pinarayi Vijayan',
      'Naveen Patnaik',
      'Mayawati',
      'Lalu Prasad Yadav',
      'Asaduddin Owaisi',
    ],
  ],

  'indian-festivals': [
    // Major pan-India celebrations
    ['Diwali', 'Holi', 'Eid', 'Navratri', 'Ganesh Chaturthi', 'Dussehra', 'Janmashtami', 'Durga Puja', 'Republic Day'],
    // Harvest & solar/lunar New Years
    ['Onam', 'Pongal', 'Makar Sankranti', 'Baisakhi', 'Lohri', 'Bihu', 'Gudi Padwa', 'Ugadi', 'Basant Panchami'],
    // Family bonds, fasts & cultural traditions
    ['Raksha Bandhan', 'Karva Chauth', 'Teej', 'Chhath Puja', 'Maha Shivratri', 'Ram Navami', 'Hanuman Jayanti', 'Pushkar Fair'],
    // Spiritual congregations & cultural fairs
    ['Guru Nanak Jayanti', 'Kumbh Mela', 'Buddha Purnima', 'Mahavir Jayanti', 'Hornbill Festival', 'Pushkar Fair', 'Thrissur Pooram'],
  ],

  'indian-mythology': [
    // Ramayana figures & places
    ['Lord Rama', 'Hanuman', 'Ravana', 'Sita', 'Ayodhya', 'Lakshmana', 'Kumbhakarna', 'Vibhishana', 'Pushpaka Vimana'],
    // Mahabharata characters & epic battle
    [
      'Lord Krishna',
      'Arjuna',
      'Kurukshetra',
      'Bhagavad Gita',
      'Karna',
      'Bheema',
      'Draupadi',
      'Yudhishthira',
      'Duryodhana',
      'Bhishma Pitamah',
      'Dronacharya',
      'Abhimanyu',
      'Shakuni',
      'Ashwatthama',
    ],
    // Deities & sages
    [
      'Lord Shiva',
      'Lord Ganesha',
      'Goddess Durga',
      'Goddess Lakshmi',
      'Goddess Saraswati',
      'Lord Krishna',
      'Lord Rama',
      'Indra',
      'Narada Muni',
      'Bheema',
    ],
    // Sacred mounts, weapons & cosmic events
    ['Garuda', 'Nandi', 'Sudarshan Chakra', 'Pushpaka Vimana', 'Samudra Manthan'],
  ],

  'indian-influencers': [
    // Sketch & roast YouTubers
    ['CarryMinati', 'Bhuvan Bam', 'Ashish Chanchlani', 'Triggered Insaan', 'Harsh Beniwal', 'Slayy Point', 'Be YouNick'],
    // Stand-up comedians
    [
      'Zakir Khan',
      'Tanmay Bhat',
      'Samay Raina',
      'Abhishek Upmanyu',
      'Bassii (Anubhav Singh Bassi)',
      'Munawar Faruqui',
      'Rohan Joshi',
      'Biswa Kalyan Rath',
      'Vir Das',
      'Kenny Sebastian',
    ],
    // Lifestyle, fashion & pop creators
    ['Prajakta Koli', 'Kusha Kapila', 'Komal Pandey', 'Dolly Singh', 'Orry', 'Kenny Sebastian', 'Vir Das'],
    // Podcasters, explainers & motivational speakers
    ['Ranveer Allahbadia', 'Dhruv Rathee', 'Ankur Warikoo', 'Raj Shamani', 'Sandeep Maheshwari', 'Tanmay Bhat', 'Samay Raina'],
    // Tech, gaming & daily vloggers
    ['Technical Guruji', 'Sourav Joshi', 'Mythpat', 'Techno Gamerz', 'Flying Beast'],
  ],

  'indian-actors-characters': [
    // Iconic villains & crime bosses
    ['Gabbar Singh', 'Mogambo', 'Crime Master Gogo', 'Kaleen Bhaiya', 'Hathoda Tyagi', 'Kattappa', 'Bhiku Mhatre', 'Sardar Khan'],
    // Cult comedy characters
    [
      'Baburao Ganpatrao Apte',
      'Jethalal Gada',
      'Circuit',
      'Daya Ben',
      'Chatur Ramalingam',
      'Majnu Bhai',
      'Uday Shetty',
      'Raju (Hera Pheri)',
      'Munna Bhai',
    ],
    // Romantic & youth heroes/heroines
    ['Rancho', 'Raj (DDLJ)', 'Simran (DDLJ)', 'Geet (Jab We Met)', 'Poo (K3G)'],
    // Cops, mass heroes & crime leads
    [
      'Chulbul Pandey',
      'Singham',
      'Bahubali',
      'Pushpa Raj',
      'Rocky Bhai',
      'ACP Pradyuman',
      'Guddu Pandit',
      'Shrikant Tiwari',
      'Bhiku Mhatre',
      'Sardar Khan',
      'Kaleen Bhaiya',
    ],
    // Classic comics & folk wits
    ['Chacha Chaudhary', 'Tenali Rama', 'Birbal', 'Suppandi', 'Kattappa'],
  ],

  'indian-sports': [
    // Sports & leagues
    ['Kabaddi', 'Badminton', 'Chess', 'Hockey', 'Wrestling', 'IPL', 'Kho Kho', 'Pro Kabaddi League', 'Mallakhamb', 'Jallikattu'],
    // Badminton & tennis champions
    ['PV Sindhu', 'Sania Mirza', 'Saina Nehwal', 'Lakshya Sen', 'Leander Paes', 'Mahesh Bhupathi', 'Rohan Bopanna'],
    // Track, shooting, weightlifting & boxing Olympians
    ['Neeraj Chopra', 'Mary Kom', 'Abhinav Bindra', 'Mirabai Chanu', 'Manu Bhaker', 'Milkha Singh', 'P.T. Usha'],
    // Wrestling icons
    ['Bajrang Punia', 'Vinesh Phogat', 'Sushil Kumar', 'Wrestling', 'Dhyan Chand'],
    // Chess grandmasters
    ['Viswanathan Anand', 'D Gukesh', 'R Praggnanandhaa', 'Chess'],
    // Football, hockey legends & league stars
    ['Sunil Chhetri', 'Dhyan Chand', 'Hockey', 'Pro Kabaddi League', 'Sushil Kumar'],
  ],

  'indian-culture': [
    // Wedding ceremonies & festive dances
    ['Garba', 'Bhangra', 'Sangeet', 'Mehndi', 'Baraat', 'Haldi Ceremony', 'Dandiya', 'Vidaai', 'Jaimala', 'Rangoli'],
    // Traditional attire & accessories
    ['Saree', 'Kurta Pyjama', 'Bindi', 'Banarasi Silk', 'Pagdi (Turban)', 'Kolhapuri Chappal', 'Chikankari', 'Kanjeevaram Saree'],
    // Classical dance & instruments
    ['Bharatanatyam', 'Kathak', 'Tabla', 'Sitar', 'Kuchipudi', 'Kathakali', 'Odissi', 'Kathputli'],
    // Wellness, etiquette & folk arts
    ['Yoga', 'Namaste', 'Ayurveda', 'Madhubani Painting', 'Warli Art', 'Kathputli', 'Atithi Devo Bhava', 'Rangoli', 'Kuchipudi'],
  ],

  'indian-everyday-objects': [
    // Kitchen utensils & vessels
    [
      'Pressure Cooker',
      'Tiffin Box',
      'Belan (Rolling Pin)',
      'Tawa',
      'Steel Glass',
      'Chai Kulhad',
      'Sil Batta',
      'Matka (Clay Pot)',
      'Lota',
      'Mixie (Mixer Grinder)',
      'Surahi',
      'Katora',
      'Paan Daan',
    ],
    // Home fixtures & appliances
    [
      'Ceiling Fan',
      'Mosquito Racket',
      'Bucket and Mug',
      'Charpai',
      'Plastic Chair',
      'TV Remote in Plastic Cover',
      'Inverter',
      'Geyser',
      'Chhajja',
    ],
    // Pooja, balms & home habits
    ['Agarbatti', 'Diya', 'Odomos', 'Vicks VapoRub', 'Boroplus', 'Paan Daan', 'Jhadu (Broom)'],
    // Commute, school & footwear
    ['Auto Rickshaw', 'Chappal', 'School Bag', 'Cycle Bell', 'Hawai Chappal', 'Cello Tape', 'Jhadu (Broom)'],
  ],

  'indian-places-landmarks': [
    // Iconic monuments, forts & palaces
    [
      'Taj Mahal',
      'India Gate',
      'Gateway of India',
      'Red Fort',
      'Qutub Minar',
      'Hawa Mahal',
      'Charminar',
      'Victoria Memorial',
      'Mysore Palace',
      'Statue of Unity',
      'Amer Fort',
      'Mehrangarh Fort',
      'Golden Temple',
    ],
    // Sacred shrines & rock-cut wonders
    [
      'Golden Temple',
      'Lotus Temple',
      'Akshardham Temple',
      'Ajanta Ellora Caves',
      'Hampi',
      'Konark Sun Temple',
      'Meenakshi Temple',
      'Khajuraho',
      'Sanchi Stupa',
      'Elephanta Caves',
      'Taj Mahal',
      'Mysore Palace',
    ],
    // Coasts, lakes, bridges & scenic wonders
    [
      'Marine Drive',
      'Howrah Bridge',
      'Baga Beach',
      'Dal Lake',
      'Rann of Kutch',
      'Rohtang Pass',
      'Pangong Lake',
      'Lonar Crater',
      'Kanyakumari',
    ],
    // Wildlife reserves & natural parks
    ['Bandhavgarh', 'Jim Corbett Park', 'Kaziranga', 'Lonar Crater', 'Kanyakumari'],
  ],
};

function normalizeWordKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isSameWordEntry(a: WordEntry, b: WordEntry): boolean {
  if (a.id === b.id) return true;
  const na = normalizeWordKey(a.word);
  const nb = normalizeWordKey(b.word);
  return Boolean(na && nb && na === nb) || a.word.trim().toLowerCase() === b.word.trim().toLowerCase();
}

/**
 * Selects a DIFFERENT valid `WordEntry` from the EXACT SAME `category` for the imposter.
 * Priority:
 *   1. Curated same-category context peers matching active difficulty & comparable familiarity
 *   2. Curated same-category context peers of any difficulty
 *   3. Other words from `category.words` matching the active difficulty pool
 *   4. Any other valid word from `category.words`
 *   5. `null` when the category has fewer than 2 distinct words
 */
export function pickSameCategoryAlternativeWord(
  category: Category,
  secretWord: WordEntry,
  difficulty: Difficulty,
  recentAlternatives: string[] = [],
  rng: () => number = Math.random
): { alternativeWord: WordEntry | null; updatedRecentAlternatives: string[] } {
  const allOtherEntries = category.words.filter((w) => !isSameWordEntry(w, secretWord));
  if (allOtherEntries.length === 0) {
    return { alternativeWord: null, updatedRecentAlternatives: recentAlternatives };
  }

  const entryByLowerWord = new Map<string, WordEntry>();
  for (const entry of allOtherEntries) {
    const key = entry.word.trim().toLowerCase();
    if (!entryByLowerWord.has(key)) {
      entryByLowerWord.set(key, entry);
    }
  }

  const difficultyPool = getWordsForDifficulty(category, difficulty).filter(
    (w) => !isSameWordEntry(w, secretWord)
  );
  const difficultyPoolIds = new Set(difficultyPool.map((w) => w.id));

  // Build curated context peer list from SAME_CATEGORY_CLUSTERS[category.id]
  const clusters = SAME_CATEGORY_CLUSTERS[category.id] ?? [];
  const secretLower = secretWord.word.trim().toLowerCase();
  const secretNorm = normalizeWordKey(secretWord.word);

  const curatedPeerMap = new Map<string, WordEntry>();
  for (const group of clusters) {
    const matchesSecret = group.some(
      (item) =>
        item.trim().toLowerCase() === secretLower ||
        normalizeWordKey(item) === secretNorm
    );
    if (!matchesSecret) continue;

    for (const item of group) {
      const candidate = entryByLowerWord.get(item.trim().toLowerCase());
      if (candidate && !isSameWordEntry(candidate, secretWord)) {
        curatedPeerMap.set(candidate.id, candidate);
      }
    }
  }

  const curatedPeers = Array.from(curatedPeerMap.values());
  const curatedInDiff = curatedPeers.filter((w) => difficultyPoolIds.has(w.id));

  // Build prioritized candidate buckets (all strictly guaranteed to be in category.words)
  const sameFamiliarityCurated = curatedInDiff.filter(
    (w) => w.difficulty === secretWord.difficulty
  );
  const sameFamiliarityPool = difficultyPool.filter(
    (w) => w.difficulty === secretWord.difficulty
  );

  const candidateBuckets: WordEntry[][] = [
    sameFamiliarityCurated,
    curatedInDiff,
    curatedPeers,
    sameFamiliarityPool,
    difficultyPool,
    allOtherEntries,
  ];

  const recentSet = new Set(recentAlternatives.map((r) => r.trim().toLowerCase()));

  // First try buckets preferring fresh (non-recently-used) alternatives
  let selected: WordEntry | null = null;
  let usedFreshPool = false;

  for (const bucket of candidateBuckets) {
    if (bucket.length === 0) continue;
    const fresh = bucket.filter((w) => !recentSet.has(w.word.trim().toLowerCase()));
    if (fresh.length > 0) {
      selected = fresh[Math.floor(rng() * fresh.length)];
      usedFreshPool = true;
      break;
    }
  }

  // If all options were recently used, pick from the highest-priority non-empty bucket
  if (!selected) {
    for (const bucket of candidateBuckets) {
      if (bucket.length > 0) {
        selected = bucket[Math.floor(rng() * bucket.length)];
        break;
      }
    }
  }

  if (!selected) {
    return { alternativeWord: null, updatedRecentAlternatives: recentAlternatives };
  }

  const updatedRecentAlternatives = usedFreshPool
    ? [...recentAlternatives.slice(-24), selected.word]
    : [selected.word];

  return {
    alternativeWord: selected,
    updatedRecentAlternatives,
  };
}
