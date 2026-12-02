import type { BedtimeStory } from '../types/story';

export const CURATED_STORIES: BedtimeStory[] = [
  {
    id: 'sleepy-bear',
    titleTh: 'พี่หมีกับตะเกียงหิ่งห้อย',
    titleEn: 'Barnaby Bear’s Warm Lantern',
    subtitleTh: 'การเดินเล่นยามค่ำอันแสนอ่อนโยนในป่าสนที่เต็มไปด้วยแสงหิ่งห้อยจนถึงเวลานอนหลับ',
    subtitleEn: 'A peaceful, unhurried evening walk through sleepy pines lit by fireflies before climbing into bed.',
    moralTh: 'ไม่ว่าคืนนี้จะเงียบสงบเพียงใด แสงอบอุ่นในหัวใจจะคอยอยู่เป็นเพื่อนหนูเสมอ หลับฝันดีนะ',
    moralEn: 'No matter how quiet the night grows, a gentle warmth stays right beside you. Goodnight.',
    character: 'bear',
    theme: 'forest',
    readingMinutes: 6,
    coverImage: '/src/assets/images/story_sleepy_bear_1796197754142.jpg',
    pages: [
      {
        pageNumber: 1,
        sceneMood: 'twilight',
        sceneVariant: 'cabin-prep',
        sceneLabelTh: 'เตรียมตัวเข้านอนในบ้านไม้',
        sceneLabelEn: 'Getting ready in the cozy cabin',
        pageImage: '/src/assets/images/scene_bear_bedroom_1796199057864.jpg',
        textTh:
          'เมื่อท้องฟ้าสีส้มจางลงจนกลายเป็นสีน้ำเงินเข้ม พี่หมีบาร์นาบี้ก็แปรงฟันและสวมชุดนอนลายทางตัวโปรดเรียบร้อยแล้ว เสียงนาฬิกาไม้บนผนังเดินช้าๆ ราวกับกำลังเตือนว่าใกล้เวลาพักผ่อนเต็มที',
        textEn:
          'As the evening sky faded from soft amber to deep twilight blue, Barnaby Bear brushed his teeth and slipped into his favorite striped pajamas. The wooden clock ticked slowly, whispering that bedtime was near.',
        vocabulary: [
          { id: 'sb-1-1', wordTh: 'ท้องฟ้า', wordEn: 'sky', x: 24, y: 22 },
          { id: 'sb-1-2', wordTh: 'ชุดนอน', wordEn: 'pajamas', x: 52, y: 52 },
          { id: 'sb-1-3', wordTh: 'นาฬิกา', wordEn: 'clock', x: 76, y: 26 },
        ],
      },
      {
        pageNumber: 2,
        sceneMood: 'twilight',
        sceneVariant: 'mossy-path',
        sceneLabelTh: 'จุดตะเกียงแก้วสีน้ำผึ้ง',
        sceneLabelEn: 'Lighting the honey-glow lantern',
        pageImage: '/src/assets/images/scene_bear_firefly_path_1796202054358.jpg',
        textTh:
          'ก่อนจะมุดเข้าใต้ผ้าห่มผืนหนา พี่หมีหยิบตะเกียงแก้วใบจิ๋วที่ส่องแสงสีน้ำผึ้งนวลๆ ขึ้นมาถือไว้ เขาชอบแง้มประตูไม้เดินออกไปบอกฝันดีกับต้นไม้รอบบ้านทุกคืน',
        textEn:
          'Before climbing beneath his warm blanket, Barnaby picked up a tiny glass lantern glowing with soft honey light. Each night he loved stepping outside to wish the trees a gentle goodnight.',
        vocabulary: [
          { id: 'sb-2-1', wordTh: 'แสง', wordEn: 'light', x: 68, y: 52 },
          { id: 'sb-2-2', wordTh: 'ต้นไม้', wordEn: 'trees', x: 24, y: 28 },
          { id: 'sb-2-3', wordTh: 'ผ้าห่ม', wordEn: 'blanket', x: 26, y: 66 },
        ],
      },
      {
        pageNumber: 3,
        sceneMood: 'twilight',
        sceneVariant: 'mossy-path',
        sceneLabelTh: 'ก้าวเดินเบาๆ บนพรมมอส',
        sceneLabelEn: 'Soft paws along the mossy path',
        pageImage: '/src/assets/images/story_sleepy_bear_1796197754142.jpg',
        textTh:
          'ทางเดินหน้าบ้านปูด้วยมอสสีเขียวนุ่มเหมือนพรมกำมะหยี่ เสียงฝีเท้าของพี่หมีเบาจนใบไม้แห้งแทบไม่ขยับ สายลมเย็นยามค่ำพัดโชยกลิ่นใบสนสดชื่นชวนให้หายใจเข้าลึกๆ อย่างสบายใจ',
        textEn:
          'The path outside was cushioned with soft green moss. Barnaby’s paws stepped so lightly that not a single dry leaf rustled, while a cool evening breeze carried the peaceful scent of pine.',
        vocabulary: [
          { id: 'sb-3-1', wordTh: 'ทางเดิน', wordEn: 'path', x: 26, y: 66 },
          { id: 'sb-3-2', wordTh: 'สีเขียว', wordEn: 'green', x: 74, y: 68 },
          { id: 'sb-3-3', wordTh: 'ใบไม้', wordEn: 'leaf', x: 76, y: 34 },
        ],
      },
      {
        pageNumber: 4,
        sceneMood: 'moonrise',
        sceneVariant: 'firefly-dance',
        sceneLabelTh: 'ระบำแสงหิ่งห้อย',
        sceneLabelEn: 'A silent dance of fireflies',
        pageImage: '/src/assets/images/scene_bear_firefly_path_1796202054358.jpg',
        textTh:
          'ทันใดนั้น หิ่งห้อยตัวน้อยๆ ก็ค่อยๆ บินออกมาจากพุ่มเฟิร์นทีละตัว พวกมันส่องแสงสีทองอ่อนๆ ลอยวนรอบตะเกียงแก้วราวกับกำลังเต้นรำช้าๆ ในความเงียบสงบของป่า',
        textEn:
          'One by one, tiny fireflies drifted out from beneath the ferns. Their soft gold light floated in slow circles around his lantern like a quiet, dreamy dance in the forest air.',
        vocabulary: [
          { id: 'sb-4-1', wordTh: 'แสง', wordEn: 'light', x: 28, y: 36 },
          { id: 'sb-4-2', wordTh: 'สีทอง', wordEn: 'gold', x: 68, y: 54 },
          { id: 'sb-4-3', wordTh: 'ป่า', wordEn: 'forest', x: 76, y: 24 },
        ],
      },
      {
        pageNumber: 5,
        sceneMood: 'moonrise',
        sceneVariant: 'forest-hollow',
        sceneLabelTh: 'บอกฝันดีเพื่อนร่วมป่า',
        sceneLabelEn: 'Wishing the woodland goodnight',
        pageImage: '/src/assets/images/scene_owl_forest_sleep_1796199059079.jpg',
        textTh:
          'พี่หมีหยุดทักทายต้นไม้สูงใหญ่ที่ยืนนิ่งใต้แสงดาว แวะดูลูกกระรอกที่ซุกตัวหลับอยู่ในโพรงไม้อุ่นๆ แล้วกระซิบบอกฝันดีเบาๆ เพื่อไม่ให้ใครสะดุ้งตื่น',
        textEn:
          'Barnaby paused beneath the tall sleepy tree under the stars and peeked gently at the baby squirrels curled inside their warm hollow, whispering a quiet goodnight so nobody would wake.',
        vocabulary: [
          { id: 'sb-5-1', wordTh: 'ต้นไม้', wordEn: 'tree', x: 22, y: 46 },
          { id: 'sb-5-2', wordTh: 'กระรอก', wordEn: 'squirrels', x: 24, y: 64 },
          { id: 'sb-5-3', wordTh: 'ดาว', wordEn: 'stars', x: 76, y: 26 },
        ],
      },
      {
        pageNumber: 6,
        sceneMood: 'starlight',
        sceneVariant: 'mirror-lake',
        sceneLabelTh: 'เงาจันทร์บนลำธารใส',
        sceneLabelEn: 'Moonlight resting on the brook',
        pageImage: '/src/assets/images/scene_bear_moon_brook_1796202055659.jpg',
        textTh:
          'ข้างทางเดินมีลำธารสายเล็กไหลเอื่อยๆ น้ำใสสะท้อนแสงพระจันทร์เสี้ยวและดวงดาวระยิบระยับ พี่หมีนั่งพักบนขอนไม้สักครู่ ฟังเสียงน้ำไหลเบาๆ เหมือนเพลงกล่อมนอน',
        textEn:
          'Beside the trail, a little silver brook rippled slowly past smooth stones, mirroring the crescent moon and bright stars. Barnaby rested on a mossy log and listened to the gentle water hum.',
        vocabulary: [
          { id: 'sb-6-1', wordTh: 'พระจันทร์', wordEn: 'moon', x: 76, y: 24 },
          { id: 'sb-6-2', wordTh: 'ดาว', wordEn: 'stars', x: 32, y: 22 },
          { id: 'sb-6-3', wordTh: 'น้ำ', wordEn: 'water', x: 52, y: 66 },
        ],
      },
      {
        pageNumber: 7,
        sceneMood: 'starlight',
        sceneVariant: 'firefly-dance',
        sceneLabelTh: 'โบกมือลาแสงดาวและหิ่งห้อย',
        sceneLabelEn: 'Waving goodbye to the night lights',
        pageImage: '/src/assets/images/story_sleepy_bear_1796197754142.jpg',
        textTh:
          'เมื่อดวงดาวบนฟ้าเริ่มส่องแสงนวลตาขึ้นเรื่อยๆ พี่หมีก็หาวหวอดเบาๆ สองสามครั้ง เขาโบกมือลาฝูงหิ่งห้อย แล้วเดินกลับตามทางเดินมอสตรงสู่บ้านอย่างช้าๆ',
        textEn:
          'As the stars overhead grew brighter and softer, Barnaby let out two big, sleepy yawns. He waved gently to the fireflies and padded slowly back along the mossy path toward home.',
        vocabulary: [
          { id: 'sb-7-1', wordTh: 'ดาว', wordEn: 'stars', x: 30, y: 22 },
          { id: 'sb-7-2', wordTh: 'บ้าน', wordEn: 'home', x: 74, y: 44 },
          { id: 'sb-7-3', wordTh: 'ทางเดิน', wordEn: 'path', x: 28, y: 66 },
        ],
      },
      {
        pageNumber: 8,
        sceneMood: 'starlight',
        sceneVariant: 'bedroom-lantern',
        sceneLabelTh: 'กลับเข้าสู่ห้องนอนแสนอุ่น',
        sceneLabelEn: 'Warmth inside the wooden bedroom',
        pageImage: '/src/assets/images/scene_bear_firefly_path_1796202054358.jpg',
        textTh:
          'เมื่อเปิดประตูกลับเข้ามาในห้องนอน กลิ่นไม้อบอุ่นและแสงไฟสลัวๆ ก็โอบกอดเขาทันที พี่หมีวางตะเกียงแก้วไว้บนโต๊ะข้างเตียง ปรับแสงให้เหลือเพียงแสงสีทองนุ่มนวล',
        textEn:
          'Stepping back inside his cozy bedroom, the warm room wrapped around him right away. Barnaby set his glass lantern gently on the table beside his bed so only a soft golden glow remained.',
        vocabulary: [
          { id: 'sb-8-1', wordTh: 'ห้องนอน', wordEn: 'bedroom', x: 26, y: 28 },
          { id: 'sb-8-2', wordTh: 'โต๊ะ', wordEn: 'table', x: 78, y: 52 },
          { id: 'sb-8-3', wordTh: 'เตียง', wordEn: 'bed', x: 52, y: 66 },
        ],
      },
      {
        pageNumber: 9,
        sceneMood: 'dreaming',
        sceneVariant: 'cozy-quilt',
        sceneLabelTh: 'ซุกตัวใต้ผ้าห่มลายปะ',
        sceneLabelEn: 'Tucked under the patchwork quilt',
        pageImage: '/src/assets/images/scene_bear_bedroom_1796199057864.jpg',
        textTh:
          'เขาดึงผ้าห่มลายปะสีอบอุ่นขึ้นมาคลุมถึงอก กอดตุ๊กตาหมีตัวเล็กไว้ข้างหมอน มองออกไปนอกหน้าต่างเห็นหิ่งห้อยสองสามดวงยังลอยส่องแสงทักทายอยู่ไกลๆ',
        textEn:
          'He pulled the soft patchwork blanket right up to his chin and tucked his tiny plush bear beside the pillow. Outside the window, a few friendly fireflies still blinked softly in the pine shadows.',
        vocabulary: [
          { id: 'sb-9-1', wordTh: 'หน้าต่าง', wordEn: 'window', x: 28, y: 26 },
          { id: 'sb-9-2', wordTh: 'ผ้าห่ม', wordEn: 'blanket', x: 42, y: 62 },
          { id: 'sb-9-3', wordTh: 'หมอน', wordEn: 'pillow', x: 64, y: 40 },
          { id: 'sb-9-4', wordTh: 'หมี', wordEn: 'bear', x: 24, y: 48 },
        ],
      },
      {
        pageNumber: 10,
        sceneMood: 'dreaming',
        sceneVariant: 'deep-slumber',
        sceneLabelTh: 'หลับสนิทในอ้อมกอดราตรี',
        sceneLabelEn: 'Fast asleep till morning light',
        pageImage: '/src/assets/images/scene_bear_moon_brook_1796202055659.jpg',
        textTh:
          'เปลือกตาของพี่หมีค่อยๆ ปิดลงอย่างช้าๆ เสียงลมหายใจเข้าออกสม่ำเสมอและแผ่วเบา พาเขาหลับเข้าสู่ความฝันอันแสนหวานและปลอดภัยจนถึงเช้าวันใหม่',
        textEn:
          'Barnaby’s heavy eyelids drifted quietly shut. His slow, steady breathing carried him peacefully to sleep with warm dreams until the morning sun returned.',
        vocabulary: [
          { id: 'sb-10-1', wordTh: 'หลับ', wordEn: 'sleep', x: 48, y: 44 },
          { id: 'sb-10-2', wordTh: 'ฝัน', wordEn: 'dreams', x: 74, y: 26 },
          { id: 'sb-10-3', wordTh: 'เช้า', wordEn: 'morning', x: 24, y: 24 },
        ],
      },
    ],
  },
  {
    id: 'cloud-sheep',
    titleTh: 'แกะน้อยนับก้อนเมฆ',
    titleEn: 'The Little Cloud Sheep',
    subtitleTh: 'การเดินทางล่องลอยแสนอ่อนโยนของลูกแกะขนนุ่มเพื่อตามหาหมอนปุยเมฆบนท้องฟ้ายามค่ำ',
    subtitleEn: 'A fluffy little lamb floats gently through the evening sky searching for the softest cloud pillow.',
    moralTh: 'หลับตาลงช้าๆ แล้วปล่อยให้ความฝันพาเราล่องลอยไปบนปุยเมฆแสนนุ่มนะ',
    moralEn: 'Close your eyes softly and let your dreams drift across the gentle clouds.',
    character: 'sheep',
    theme: 'clouds',
    readingMinutes: 5,
    coverImage: '/src/assets/images/story_cloud_sheep_1796197754449.jpg',
    pages: [
      {
        pageNumber: 1,
        sceneMood: 'twilight',
        sceneVariant: 'evening-meadow',
        sceneLabelTh: 'ทุ่งหญ้ายามอาทิตย์อัสดง',
        sceneLabelEn: 'Evening breeze over the meadow',
        pageImage: '/src/assets/images/scene_sheep_twilight_meadow_1796202055974.jpg',
        textTh:
          'เมื่อดวงอาทิตย์ลับขอบฟ้าไปอย่างช้าๆ ทุ่งหญ้ากว้างก็อาบไปด้วยแสงสีน้ำเงินอุ่นๆ แกะน้อยตัวหนึ่งเพิ่งอาบน้ำอุ่นเสร็จใหม่ๆ จนขนแกะฟูสีขาวราวกับสำลี',
        textEn:
          'As the sun slowly tucked itself behind the hills, the quiet grass meadow bathed in soft blue light. A fluffy little sheep finished her warm evening bath, her wool as soft and white as fresh cotton.',
        vocabulary: [
          { id: 'cs-1-1', wordTh: 'หญ้า', wordEn: 'grass', x: 24, y: 66 },
          { id: 'cs-1-2', wordTh: 'แกะ', wordEn: 'sheep', x: 52, y: 50 },
          { id: 'cs-1-3', wordTh: 'สีขาว', wordEn: 'white', x: 76, y: 42 },
        ],
      },
      {
        pageNumber: 2,
        sceneMood: 'twilight',
        sceneVariant: 'floating-sky',
        sceneLabelTh: 'ลอยขึ้นตามสายลมยามค่ำ',
        sceneLabelEn: 'Drifting up on the night breeze',
        pageImage: '/src/assets/images/story_cloud_sheep_1796197754449.jpg',
        textTh:
          'เธอเงยหน้ามองท้องฟ้ายามเย็นและสงสัยว่า ก้อนเมฆสีครีมที่ลอยอยู่ด้านบนจะนุ่มนิ่มเหมือนขนแกะไหม เธอจึงกระโดดเบาๆ และปล่อยให้ลมเย็นช่วยพยุงตัวลอยขึ้นไปอย่างช้าๆ',
        textEn:
          'Looking up at the darkening sky, Little Sheep wondered if the creamy clouds above felt just as soft as her fleece. She gave one gentle hop and let the calm night wind lift her skyward.',
        vocabulary: [
          { id: 'cs-2-1', wordTh: 'ท้องฟ้า', wordEn: 'sky', x: 24, y: 22 },
          { id: 'cs-2-2', wordTh: 'เมฆ', wordEn: 'clouds', x: 76, y: 36 },
          { id: 'cs-2-3', wordTh: 'ลม', wordEn: 'wind', x: 28, y: 56 },
        ],
      },
      {
        pageNumber: 3,
        sceneMood: 'twilight',
        sceneVariant: 'warm-cloud',
        sceneLabelTh: 'ก้อนเมฆสีแสงเทียน',
        sceneLabelEn: 'A cloud tinted like candlelight',
        pageImage: '/src/assets/images/scene_sheep_twilight_meadow_1796202055974.jpg',
        textTh:
          'ก้อนเมฆก้อนแรกที่เธอลอยไปถึงมีสีส้มนวลเหมือนแสงเทียนยามเย็น แต่มันยังเก็บไออุ่นจากดวงอาทิตย์หลงเหลืออยู่เล็กน้อย แกะน้อยยิ้มขอบคุณอย่างสุภาพแล้วค่อยๆ ลอยผ่านไปในความเงียบ',
        textEn:
          'The first cloud she reached glowed softly like warm orange candlelight, still holding a trace of afternoon sun. Little Sheep smiled kindly and drifted onward through the hushed evening air.',
        vocabulary: [
          { id: 'cs-3-1', wordTh: 'เมฆ', wordEn: 'cloud', x: 50, y: 62 },
          { id: 'cs-3-2', wordTh: 'สีส้ม', wordEn: 'orange', x: 26, y: 34 },
          { id: 'cs-3-3', wordTh: 'ดวงอาทิตย์', wordEn: 'sun', x: 76, y: 24 },
        ],
      },
      {
        pageNumber: 4,
        sceneMood: 'moonrise',
        sceneVariant: 'floating-sky',
        sceneLabelTh: 'หมอกสีเงินและกระดิ่งดาว',
        sceneLabelEn: 'Silver mist and tiny chimes',
        pageImage: '/src/assets/images/scene_sheep_counting_stars_1796202056891.jpg',
        textTh:
          'สูงขึ้นไปอีกหน่อย เธอพบเมฆสีเงินบางเบาที่ลอยเรียงรายเหมือนสายน้ำ อากาศรอบตัวเย็นสบายกำลังดี มีเสียงลมพัดแผ่วๆ ฟังคล้ายเสียงเพลงจากที่ไกลแสนไกล',
        textEn:
          'A little higher up, she floated past silver clouds stretching like a quiet river. The night air felt cool and comforting, humming softly like distant music.',
        vocabulary: [
          { id: 'cs-4-1', wordTh: 'สีเงิน', wordEn: 'silver', x: 26, y: 32 },
          { id: 'cs-4-2', wordTh: 'เพลง', wordEn: 'music', x: 74, y: 26 },
          { id: 'cs-4-3', wordTh: 'ลม', wordEn: 'air', x: 74, y: 64 },
        ],
      },
      {
        pageNumber: 5,
        sceneMood: 'moonrise',
        sceneVariant: 'moon-pillow',
        sceneLabelTh: 'หมอนเมฆใต้พระจันทร์เสี้ยว',
        sceneLabelEn: 'The creamy pillow beneath the moon',
        pageImage: '/src/assets/images/story_cloud_sheep_1796197754449.jpg',
        textTh:
          'แล้วแกะน้อยก็พบก้อนเมฆสีขาวนวลใบใหญ่ที่ลอยนิ่งอยู่ใต้พระจันทร์เสี้ยว เมื่อลองวางคางเล็กๆ ลงไป ก้อนเมฆก็ยุบตัวรับอย่างอ่อนโยนราวกับหมอนขนนกวิเศษ',
        textEn:
          'Soon Little Sheep discovered a wide, creamy cloud resting right beneath the crescent moon. When she placed her little chin upon it, the cloud yielded softly like a magical feather pillow.',
        vocabulary: [
          { id: 'cs-5-1', wordTh: 'พระจันทร์', wordEn: 'moon', x: 78, y: 22 },
          { id: 'cs-5-2', wordTh: 'เมฆ', wordEn: 'cloud', x: 30, y: 68 },
          { id: 'cs-5-3', wordTh: 'หมอน', wordEn: 'pillow', x: 72, y: 66 },
          { id: 'cs-5-4', wordTh: 'แกะ', wordEn: 'Sheep', x: 46, y: 42 },
        ],
      },
      {
        pageNumber: 6,
        sceneMood: 'starlight',
        sceneVariant: 'star-ripples',
        sceneLabelTh: 'นับดาวดวงเล็กทีละดวง',
        sceneLabelEn: 'Counting stars one by one',
        pageImage: '/src/assets/images/scene_sheep_counting_stars_1796202056891.jpg',
        textTh:
          'จากบนหมอนก้อนเมฆใบใหญ่ แกะน้อยมองเห็นดาวส่องประกายระยิบระยับอยู่รายรอบ เธอเริ่มนับดาวเบาๆ ในใจ หนึ่ง สอง สาม จนใจค่อยๆ สงบนิ่งลง',
        textEn:
          'From her cozy cloud perch, Little Sheep watched golden stars shimmer gently all around. She began counting them quietly in her mind—one, two, three—until every thought grew calm and still.',
        vocabulary: [
          { id: 'cs-6-1', wordTh: 'ดาว', wordEn: 'stars', x: 28, y: 22 },
          { id: 'cs-6-2', wordTh: 'หนึ่ง', wordEn: 'one', x: 52, y: 64 },
          { id: 'cs-6-3', wordTh: 'สอง', wordEn: 'two', x: 76, y: 26 },
        ],
      },
      {
        pageNumber: 7,
        sceneMood: 'starlight',
        sceneVariant: 'warm-cloud',
        sceneLabelTh: 'ผ้าห่มปุยเมฆสีครีม',
        sceneLabelEn: 'Tucked inside a puff of cloud',
        pageImage: '/src/assets/images/scene_sheep_sleeping_1796199057226.jpg',
        textTh:
          'ก้อนเมฆน้อยๆ อีกก้อนลอยมาคลุมข้างหลังให้เธอเหมือนผ้าห่มผืนนุ่ม แกะน้อยซุกเท้าทั้งสี่เข้าใต้ขนแกะอุ่น หาวหวอดยาวๆ หนึ่งทีแล้วขยับหามุมที่สบายที่สุด',
        textEn:
          'Another soft puff of cloud drifted close to cover her back like a warm blanket. Little Sheep tucked all four hooves beneath her wool, let out a long yawn, and nestled in.',
        vocabulary: [
          { id: 'cs-7-1', wordTh: 'ผ้าห่ม', wordEn: 'blanket', x: 30, y: 58 },
          { id: 'cs-7-2', wordTh: 'หลัง', wordEn: 'back', x: 64, y: 44 },
          { id: 'cs-7-3', wordTh: 'เมฆ', wordEn: 'cloud', x: 76, y: 28 },
        ],
      },
      {
        pageNumber: 8,
        sceneMood: 'dreaming',
        sceneVariant: 'cloud-nest',
        sceneLabelTh: 'รังเมฆอุ่นกลางท้องฟ้า',
        sceneLabelEn: 'Curled up inside the cloud nest',
        pageImage: '/src/assets/images/scene_sheep_counting_stars_1796202056891.jpg',
        textTh:
          'พระจันทร์เสี้ยวยิ้มละไมแล้วหรี่แสงลงอีกนิด ดวงดาวรอบข้างค่อยๆ กะพริบช้าลงทีละดวง ราวกับกำลังช่วยกันกล่อมให้ลูกแกะน้อยหลับสบาย',
        textEn:
          'The crescent moon smiled tenderly and dimmed its warm glow just a little. Around her, the golden stars blinked slower and slower, soothing the little lamb to sleep.',
        vocabulary: [
          { id: 'cs-8-1', wordTh: 'พระจันทร์', wordEn: 'moon', x: 76, y: 68 },
          { id: 'cs-8-2', wordTh: 'ดาว', wordEn: 'stars', x: 24, y: 24 },
          { id: 'cs-8-3', wordTh: 'หลับ', wordEn: 'sleep', x: 50, y: 42 },
        ],
      },
      {
        pageNumber: 9,
        sceneMood: 'dreaming',
        sceneVariant: 'deep-slumber',
        sceneLabelTh: 'หลับฝันดีจนรุ่งเช้า',
        sceneLabelEn: 'Sweet dreams until dawn',
        pageImage: '/src/assets/images/scene_sheep_sleeping_1796199057226.jpg',
        textTh:
          'แกะน้อยหลับตาพริ้มอยู่ในรังเมฆแสนอุ่น ปล่อยให้ท้องฟ้ายามค่ำคืนโอบกอดเธอไว้ตลอดทั้งคืนอย่างสงบสุขจนถึงเช้าวันใหม่',
        textEn:
          'With eyes gently closed inside her cloud nest, Little Sheep drifted into peaceful slumber, safely cradled by the quiet night sky until morning.',
        vocabulary: [
          { id: 'cs-9-1', wordTh: 'เมฆ', wordEn: 'cloud', x: 50, y: 62 },
          { id: 'cs-9-2', wordTh: 'ท้องฟ้า', wordEn: 'sky', x: 28, y: 24 },
          { id: 'cs-9-3', wordTh: 'เช้า', wordEn: 'morning', x: 74, y: 36 },
        ],
      },
    ],
  },
  {
    id: 'dream-whale',
    titleTh: 'วาฬสีครามกับทะเลแห่งฝัน',
    titleEn: 'The Blue Whale’s Quiet Sea',
    subtitleTh: 'การแหวกว่ายอย่างเชื่องช้าของวาฬใจดีใต้แสงออโรราและโคมไฟทะเลอันแสนสงบ',
    subtitleEn: 'A gentle giant whale glides slowly beneath golden sky ribbons and glowing sea lanterns.',
    moralTh: 'หายใจเข้าลึกๆ ช้าๆ เหมือนคลื่นทะเลอันสงบ แล้วปล่อยให้ความเหนื่อยล้าหายไป',
    moralEn: 'Breathe in slowly like calm ocean waves, and let the day gently melt away.',
    character: 'whale',
    theme: 'ocean',
    readingMinutes: 5,
    coverImage: '/src/assets/images/story_dream_whale_1796197754728.jpg',
    pages: [
      {
        pageNumber: 1,
        sceneMood: 'twilight',
        sceneVariant: 'ocean-glide',
        sceneLabelTh: 'ทะเลเรียบสงบยามค่ำ',
        sceneLabelEn: 'Gliding across calm dusk waters',
        pageImage: '/src/assets/images/scene_whale_ocean_lanterns_1796202056755.jpg',
        textTh:
          'ไกลออกไปในทะเลสีครามยามค่ำคืนที่น้ำทะเลเรียบสนิท วาฬตัวใหญ่ใจดีกำลังว่ายน้ำอย่างเชื่องช้า ไม่รีบร้อนไปไหนเลยสักนิด เพราะคืนนี้มีไว้เพื่อการพักผ่อน',
        textEn:
          'Far out across the glassy midnight sea, a gentle blue whale swam slowly through the calm water. There was nowhere to hurry tonight, for the evening belonged entirely to rest.',
        vocabulary: [
          { id: 'dw-1-1', wordTh: 'วาฬ', wordEn: 'whale', x: 50, y: 56 },
          { id: 'dw-1-2', wordTh: 'ทะเล', wordEn: 'sea', x: 24, y: 68 },
          { id: 'dw-1-3', wordTh: 'น้ำ', wordEn: 'water', x: 76, y: 64 },
        ],
      },
      {
        pageNumber: 2,
        sceneMood: 'twilight',
        sceneVariant: 'aurora-ribbons',
        sceneLabelTh: 'ริ้วแสงทองเหนือผืนน้ำ',
        sceneLabelEn: 'Ribbons of gold across the sky',
        pageImage: '/src/assets/images/story_dream_whale_1796197754728.jpg',
        textTh:
          'เหนือผิวน้ำมีริ้วแสงสีทองและสีฟ้าหม่นพริ้วไหวเบาๆ ราวกับผ้าไหมที่ลอยอยู่ท่ามกลางดวงดาว สะท้อนลงมาเป็นประกายระยิบระยับบนหลังของพี่วาฬทุกครั้งที่โผล่ขึ้นมาหายใจ',
        textEn:
          'Above the gentle swells, ribbons of warm gold and muted teal drifted like floating silk across the stars, shimmering softly along the whale’s back each time he rose to breathe.',
        vocabulary: [
          { id: 'dw-2-1', wordTh: 'สีทอง', wordEn: 'gold', x: 52, y: 24 },
          { id: 'dw-2-2', wordTh: 'ดาว', wordEn: 'stars', x: 22, y: 20 },
          { id: 'dw-2-3', wordTh: 'วาฬ', wordEn: 'whale', x: 54, y: 54 },
        ],
      },
      {
        pageNumber: 3,
        sceneMood: 'moonrise',
        sceneVariant: 'ocean-glide',
        sceneLabelTh: 'ลมหายใจละอองดาว',
        sceneLabelEn: 'Breathing a mist of starlight',
        pageImage: '/src/assets/images/scene_whale_deep_dream_1796199059166.jpg',
        textTh:
          'พี่วาฬพ่นลมหายใจเป็นละอองน้ำนุ่มๆ ขึ้นสู่อากาศเย็น แสงพระจันทร์ส่องกระทบละอองน้ำจนดูเหมือนดวงดาวที่โปรยปรายลงมาบนคลื่นเบาๆ แล้วจางหายไปในความเงียบ',
        textEn:
          'The whale exhaled a soft, misty plume of water into the cool night air. The moon caught the drops like tiny stars that settled quietly back onto the waves.',
        vocabulary: [
          { id: 'dw-3-1', wordTh: 'ดาว', wordEn: 'stars', x: 30, y: 26 },
          { id: 'dw-3-2', wordTh: 'น้ำ', wordEn: 'water', x: 74, y: 68 },
          { id: 'dw-3-3', wordTh: 'พระจันทร์', wordEn: 'moon', x: 76, y: 24 },
        ],
      },
      {
        pageNumber: 4,
        sceneMood: 'moonrise',
        sceneVariant: 'jellyfish-glow',
        sceneLabelTh: 'โคมไฟแมงกะพรุนเรืองแสง',
        sceneLabelEn: 'Drifting beside jellyfish lanterns',
        pageImage: '/src/assets/images/scene_whale_ocean_lanterns_1796202056755.jpg',
        textTh:
          'รอบตัวใต้ผิวน้ำมีโคมไฟแมงกะพรุนตัวจิ๋วลอยคลอไปตามกระแสน้ำ แสงสีเหลืองนวลและสีฟ้าอ่อนจากตัวพวกมันส่องทางให้พี่วาฬอย่างนุ่มนวลสบายตา',
        textEn:
          'Beneath the surface, tiny jellyfish floated lazily with the current like soft glowing lanterns. Their warm yellow and pale sea-blue light guided the gentle whale calmly forward.',
        vocabulary: [
          { id: 'dw-4-1', wordTh: 'แมงกะพรุน', wordEn: 'jellyfish', x: 24, y: 64 },
          { id: 'dw-4-2', wordTh: 'สีฟ้า', wordEn: 'blue', x: 76, y: 62 },
          { id: 'dw-4-3', wordTh: 'วาฬ', wordEn: 'whale', x: 50, y: 50 },
        ],
      },
      {
        pageNumber: 5,
        sceneMood: 'starlight',
        sceneVariant: 'star-ripples',
        sceneLabelTh: 'บทเพลงทุ้มต่ำของท้องทะเล',
        sceneLabelEn: 'A deep, soothing ocean hum',
        pageImage: '/src/assets/images/story_dream_whale_1796197754728.jpg',
        textTh:
          'พี่วาฬเริ่มฮัมเพลงทุ้มต่ำอันแสนอบอุ่นออกมาเบาๆ เพลงนั้นก้องกังวานแผ่วเบาไปไกลใต้ทะเล คอยบอกปลาตัวเล็กและเต่าทะเลทุกตัวว่าได้เวลาหลับตาพักผ่อนแล้ว',
        textEn:
          'The great whale began to hum a low, comforting song. His gentle song drifted far through the quiet sea, telling every little fish and sea turtle that it was time to rest.',
        vocabulary: [
          { id: 'dw-5-1', wordTh: 'เพลง', wordEn: 'song', x: 26, y: 26 },
          { id: 'dw-5-2', wordTh: 'ปลา', wordEn: 'fish', x: 24, y: 64 },
          { id: 'dw-5-3', wordTh: 'เต่า', wordEn: 'turtle', x: 76, y: 66 },
        ],
      },
      {
        pageNumber: 6,
        sceneMood: 'starlight',
        sceneVariant: 'jellyfish-glow',
        sceneLabelTh: 'ลำแสงจันทร์ส่องใต้น้ำ',
        sceneLabelEn: 'Moonbeams beneath the waves',
        pageImage: '/src/assets/images/scene_whale_ocean_lanterns_1796202056755.jpg',
        textTh:
          'แสงพระจันทร์ส่องทะลุผิวน้ำลงมาเป็นแสงสีเงินทองอบอุ่น พี่วาฬลอยตัวนิ่งๆ กลางสายน้ำอุ่น ให้พระจันทร์และแมงกะพรุนโอบล้อมตัวเขาไว้เหมือนห้องนอนสีน้ำเงิน',
        textEn:
          'Soft silver light from the moon slanted gently down through the water. The whale floated peacefully still, wrapped inside the glowing jellyfish and calm blue ocean like a giant quiet bedroom.',
        vocabulary: [
          { id: 'dw-6-1', wordTh: 'พระจันทร์', wordEn: 'moon', x: 70, y: 22 },
          { id: 'dw-6-2', wordTh: 'สีน้ำเงิน', wordEn: 'blue', x: 22, y: 56 },
          { id: 'dw-6-3', wordTh: 'วาฬ', wordEn: 'whale', x: 48, y: 46 },
          { id: 'dw-6-4', wordTh: 'น้ำ', wordEn: 'water', x: 78, y: 68 },
        ],
      },
      {
        pageNumber: 7,
        sceneMood: 'starlight',
        sceneVariant: 'ocean-glide',
        sceneLabelTh: 'ล่องลอยตามคลื่นเอื่อยๆ',
        sceneLabelEn: 'Rocked by slow ocean currents',
        pageImage: '/src/assets/images/scene_whale_deep_dream_1796199059166.jpg',
        textTh:
          'น้ำทะเลอันอบอุ่นค่อยๆ ไกวตัวพี่วาฬเบาๆ ไปทางซ้ายที ทางขวาที ช้าๆ เป็นจังหวะสม่ำเสมอไม่ต่างอะไรกับเปลไม้ที่กำลังแกว่งไกวกล่อมเด็กน้อยให้นอนหลับ',
        textEn:
          'The warm deep water rocked the whale slowly from left to right in an unhurried rhythm, just like a wooden cradle swaying gently in the dark.',
        vocabulary: [
          { id: 'dw-7-1', wordTh: 'น้ำ', wordEn: 'water', x: 26, y: 66 },
          { id: 'dw-7-2', wordTh: 'ซ้าย', wordEn: 'left', x: 32, y: 34 },
          { id: 'dw-7-3', wordTh: 'ขวา', wordEn: 'right', x: 74, y: 34 },
          { id: 'dw-7-4', wordTh: 'วาฬ', wordEn: 'whale', x: 50, y: 54 },
        ],
      },
      {
        pageNumber: 8,
        sceneMood: 'dreaming',
        sceneVariant: 'deep-slumber',
        sceneLabelTh: 'มหาสมุทรทั้งผืนเงียบสงบ',
        sceneLabelEn: 'Stillness across the starry sea',
        pageImage: '/src/assets/images/story_dream_whale_1796197754728.jpg',
        textTh:
          'เสียงเพลงของพี่วาฬค่อยๆ แผ่วเบาลงจนเหลือเพียงความสงบสบาย ดอกไม้ทะเลหุบกลีบ ปลาตัวน้อยหยุดว่าย และทะเลทั้งผืนก็หลับลงพร้อมกัน',
        textEn:
          'The whale’s quiet hum softened into pure stillness. Sea flowers folded shut, little fish rested quietly, and the entire sea went to sleep together.',
        vocabulary: [
          { id: 'dw-8-1', wordTh: 'ดอกไม้', wordEn: 'flowers', x: 24, y: 66 },
          { id: 'dw-8-2', wordTh: 'ปลา', wordEn: 'fish', x: 76, y: 66 },
          { id: 'dw-8-3', wordTh: 'หลับ', wordEn: 'sleep', x: 52, y: 34 },
        ],
      },
      {
        pageNumber: 9,
        sceneMood: 'dreaming',
        sceneVariant: 'deep-slumber',
        sceneLabelTh: 'หลับใหลใต้แสงดาวตลอดคืน',
        sceneLabelEn: 'Dreaming under watchful stars',
        pageImage: '/src/assets/images/scene_whale_deep_dream_1796199059166.jpg',
        textTh:
          'พี่วาฬปิดตาลงอย่างช้าๆ ปล่อยใจให้ลอยล่องไปกับความฝันอันแสนสงบ ใต้ท้องฟ้ายามค่ำคืนที่ดวงดาวยังคงเฝ้าดูแลอยู่ข้างบนอย่างอบอุ่นตลอดทั้งคืน',
        textEn:
          'Closing his eyes slowly, the gentle whale drifted deep into calm dreams beneath the silent, watchful stars until dawn.',
        vocabulary: [
          { id: 'dw-9-1', wordTh: 'ดาว', wordEn: 'stars', x: 28, y: 22 },
          { id: 'dw-9-2', wordTh: 'ฝัน', wordEn: 'dreams', x: 74, y: 28 },
          { id: 'dw-9-3', wordTh: 'ตา', wordEn: 'eyes', x: 34, y: 52 },
          { id: 'dw-9-4', wordTh: 'วาฬ', wordEn: 'whale', x: 64, y: 52 },
        ],
      },
    ],
  },
  {
    id: 'star-boat',
    titleTh: 'เรือกระดาษแห่งดวงดาว',
    titleEn: 'The Paper Boat of Stars',
    subtitleTh: 'นิทานสั้นสบายๆ ของกระต่ายน้อยที่พับเรือกระดาษล่องไปบนทะเลสาบกระจกยามค่ำคืน',
    subtitleEn: 'A short, soothing tale of a sleepy bunny sailing a folded paper boat across a mirror lake.',
    moralTh: 'ปล่อยใจให้เบาดั่งเรือกระดาษ แล้วคลื่นความฝันจะพาหนูไปพักผ่อนอย่างสงบ',
    moralEn: 'Let your thoughts drift lightly like a paper boat on calm waters of sleep.',
    character: 'bunny',
    theme: 'moon',
    readingMinutes: 3,
    coverImage: '/src/assets/images/story_star_boat_1796197753970.jpg',
    pages: [
      {
        pageNumber: 1,
        sceneMood: 'twilight',
        sceneVariant: 'paper-fold',
        sceneLabelTh: 'พับเรือกระดาษสีครีม',
        sceneLabelEn: 'Folding a cream paper boat',
        pageImage: '/src/assets/images/scene_bunny_shore_1796199058729.jpg',
        textTh:
          'ก่อนนอนคืนนี้ กระต่ายน้อยหยิบกระดาษสีครีมอ่อนๆ มาพับเป็นเรือลำจิ๋ว แล้วพันผ้าพันคอไหมพรมสีทองอุ่นๆ รอบคอเพื่อเตรียมล่องเรือชมแสงดาว',
        textEn:
          'Before bedtime, Little Bunny folded a sheet of soft cream paper into a tiny boat. She wrapped a warm gold scarf around her neck, ready to watch the stars from the water.',
        vocabulary: [
          { id: 'st-1-1', wordTh: 'กระต่าย', wordEn: 'Bunny', x: 50, y: 46 },
          { id: 'st-1-2', wordTh: 'เรือ', wordEn: 'boat', x: 52, y: 66 },
          { id: 'st-1-3', wordTh: 'สีทอง', wordEn: 'gold', x: 26, y: 54 },
          { id: 'st-1-4', wordTh: 'กระดาษ', wordEn: 'paper', x: 76, y: 58 },
        ],
      },
      {
        pageNumber: 2,
        sceneMood: 'moonrise',
        sceneVariant: 'mirror-lake',
        sceneLabelTh: 'ทะเลสาบกระจกสะท้อนดาว',
        sceneLabelEn: 'Stars mirrored on the calm lake',
        pageImage: '/src/assets/images/story_star_boat_1796197753970.jpg',
        textTh:
          'ทะเลสาบหลังบ้านยามค่ำคืนนิ่งสนิทราวกับกระจกใส เงาของพระจันทร์เสี้ยวและดวงดาวนับร้อยสะท้อนลงบนผิวน้ำจนดูเหมือนท้องฟ้าสองผืนมาบรรจบกัน',
        textEn:
          'The lake behind the house lay as still as polished glass. The crescent moon and hundreds of stars shimmered upon the water, making two skies meet as one.',
        vocabulary: [
          { id: 'st-2-1', wordTh: 'พระจันทร์', wordEn: 'moon', x: 30, y: 20 },
          { id: 'st-2-2', wordTh: 'ดาว', wordEn: 'stars', x: 76, y: 24 },
          { id: 'st-2-3', wordTh: 'น้ำ', wordEn: 'water', x: 22, y: 64 },
          { id: 'st-2-4', wordTh: 'บ้าน', wordEn: 'house', x: 78, y: 40 },
        ],
      },
      {
        pageNumber: 3,
        sceneMood: 'starlight',
        sceneVariant: 'star-ripples',
        sceneLabelTh: 'วงคลื่นแผ่วเบาเป็นจังหวะ',
        sceneLabelEn: 'Gentle ripples in the quiet night',
        textTh:
          'เรือกระดาษลอยออกไปบนผิวน้ำอย่างแผ่วเบา มีเพียงวงคลื่นเล็กๆ ที่กระเพื่อมเป็นจังหวะช้าๆ คล้ายเสียงเพลงกล่อมนอนแสนสงบที่คอยโอบกอดเธอไว้',
        textEn:
          'The little paper boat glided gently across the water. Only soft ripples trailed behind it, swaying in the rhythm of a quiet natural song.',
        vocabulary: [
          { id: 'st-3-1', wordTh: 'เรือ', wordEn: 'boat', x: 50, y: 56 },
          { id: 'st-3-2', wordTh: 'น้ำ', wordEn: 'water', x: 26, y: 66 },
          { id: 'st-3-3', wordTh: 'เพลง', wordEn: 'song', x: 76, y: 62 },
        ],
      },
      {
        pageNumber: 4,
        sceneMood: 'dreaming',
        sceneVariant: 'lakeside-dock',
        sceneLabelTh: 'พักผ่อนข้างท่าเรือแสงตะเกียง',
        sceneLabelEn: 'Resting beside warm dock lanterns',
        pageImage: '/src/assets/images/scene_bunny_shore_1796199058729.jpg',
        textTh:
          'เมื่อเรือกระดาษลอยกลับมาเทียบท่าไม้เล็กๆ กระต่ายน้อยก็เอนตัวลงบนเบาะแสนนุ่มข้างโคมไฟดวงจิ๋ว ฟังเสียงน้ำกระซิบเบาๆ จนหลับฝันดีตลอดคืน',
        textEn:
          'As the paper boat drifted gently back to the wooden dock, Little Bunny curled up on a soft cushion beside the tiny lanterns and fell peacefully to sleep.',
        vocabulary: [
          { id: 'st-4-1', wordTh: 'หลับ', wordEn: 'sleep', x: 58, y: 58 },
          { id: 'st-4-2', wordTh: 'นุ่ม', wordEn: 'soft', x: 22, y: 66 },
          { id: 'st-4-3', wordTh: 'กระต่าย', wordEn: 'Bunny', x: 78, y: 42 },
          { id: 'st-4-4', wordTh: 'เรือ', wordEn: 'boat', x: 32, y: 54 },
        ],
      },
    ],
  },
  {
    id: 'owl-lullaby',
    titleTh: 'นกฮูกน้อยผู้เฝ้าพระจันทร์',
    titleEn: 'Little Owl’s Moonlit Song',
    subtitleTh: 'เรื่องสั้นกล่อมนอนของลูกนกฮูกตัวกลมที่ฮัมเพลงเบาๆ ให้ป่าทั้งผืนหลับสบาย',
    subtitleEn: 'A brief, calming story about a round baby owl humming a soft song for the sleeping woods.',
    moralTh: 'เสียงกระซิบเบาๆ ในยามค่ำคืนช่วยบอกเราว่าถึงเวลาพักผ่อนอย่างปลอดภัยแล้ว',
    moralEn: 'The quiet sounds of night remind us that it is safe to rest and dream.',
    character: 'owl',
    theme: 'stars',
    readingMinutes: 2,
    coverImage: '/src/assets/images/story_owl_lullaby_1796197754780.jpg',
    pages: [
      {
        pageNumber: 1,
        sceneMood: 'moonrise',
        sceneVariant: 'branch-perch',
        sceneLabelTh: 'กิ่งไม้ดอกราตรีใต้แสงจันทร์',
        sceneLabelEn: 'Perched under night blossoms',
        pageImage: '/src/assets/images/story_owl_lullaby_1796197754780.jpg',
        textTh:
          'บนกิ่งไม้ที่เต็มไปด้วยดอกไม้ราตรีสีขาวนวล ลูกนกฮูกตัวกลมขนฟูกำลังขยับปีกจัดท่านั่งให้สบายที่สุดใต้แสงพระจันทร์เต็มดวง',
        textEn:
          'Perched on a branch dotted with white night flowers, a round, fluffy baby owl settled comfortably beneath the glowing full moon.',
        vocabulary: [
          { id: 'ol-1-1', wordTh: 'พระจันทร์', wordEn: 'moon', x: 70, y: 26 },
          { id: 'ol-1-2', wordTh: 'นกฮูก', wordEn: 'owl', x: 48, y: 50 },
          { id: 'ol-1-3', wordTh: 'ดอกไม้', wordEn: 'flowers', x: 24, y: 56 },
          { id: 'ol-1-4', wordTh: 'สีขาว', wordEn: 'white', x: 76, y: 66 },
        ],
      },
      {
        pageNumber: 2,
        sceneMood: 'moonrise',
        sceneVariant: 'night-blossoms',
        sceneLabelTh: 'เพลงฮัมสามโน้ตแสนแผ่วเบา',
        sceneLabelEn: 'Humming three gentle notes',
        textTh:
          'ทุกคืนเมื่อป่าเริ่มเงียบลง นกฮูกน้อยจะมีหน้าที่ฮัมเพลงสั้นๆ เบาๆ เพียงสามโน้ต เพื่อส่งสัญญาณให้ดอกไม้และใบไม้ทุกใบพับกลีบเข้านอน',
        textEn:
          'Every night as the forest grew quiet, Little Owl hummed three soft notes to tell the flowers and leaves that it was time to fold up for sleep.',
        vocabulary: [
          { id: 'ol-2-1', wordTh: 'ดอกไม้', wordEn: 'flowers', x: 26, y: 60 },
          { id: 'ol-2-2', wordTh: 'ใบไม้', wordEn: 'leaves', x: 76, y: 56 },
          { id: 'ol-2-3', wordTh: 'ป่า', wordEn: 'forest', x: 24, y: 26 },
          { id: 'ol-2-4', wordTh: 'นกฮูก', wordEn: 'Owl', x: 52, y: 48 },
        ],
      },
      {
        pageNumber: 3,
        sceneMood: 'starlight',
        sceneVariant: 'forest-hollow',
        sceneLabelTh: 'กระรอกน้อยและลูกกวางหลับพริ้ม',
        sceneLabelEn: 'Squirrels and fawn tucked in',
        pageImage: '/src/assets/images/scene_owl_forest_sleep_1796199059079.jpg',
        textTh:
          'ละอองแสงสีทองจากดวงจันทร์ลอยเอื่อยๆ ผ่านอากาศเย็นสบาย กระรอกน้อยในโพรงไม้ขยับหางคลุมจมูก และลูกกวางข้างลำธารก็หลับตาพริ้ม',
        textEn:
          'Warm golden moonlight drifted through the mist. Inside their cozy hollow, the baby squirrels tucked into their tails, and the little deer by the brook closed her eyes.',
        vocabulary: [
          { id: 'ol-3-1', wordTh: 'กระรอก', wordEn: 'squirrels', x: 20, y: 42 },
          { id: 'ol-3-2', wordTh: 'หาง', wordEn: 'tails', x: 22, y: 24 },
          { id: 'ol-3-3', wordTh: 'กวาง', wordEn: 'deer', x: 76, y: 54 },
          { id: 'ol-3-4', wordTh: 'ตา', wordEn: 'eyes', x: 50, y: 66 },
        ],
      },
      {
        pageNumber: 4,
        sceneMood: 'dreaming',
        sceneVariant: 'under-wing',
        sceneLabelTh: 'ซุกหัวอุ่นใต้ปีกนุ่ม',
        sceneLabelEn: 'Tucked safely beneath his wing',
        pageImage: '/src/assets/images/scene_owl_under_wing_1796202056987.jpg',
        textTh:
          'เมื่อป่าทั้งผืนหลับสนิทแล้ว นกฮูกน้อยก็ซุกหัวกลมๆ ลงใต้ปีกนุ่มของตัวเอง และหลับฝันดีไปพร้อมกับแสงพระจันทร์ที่คอยเฝ้าดูแลอยู่ข้างบน',
        textEn:
          'Once the whole forest was fast asleep, Little Owl tucked his round head beneath his soft wing and drifted into sweet dreams under the watchful moon.',
        vocabulary: [
          { id: 'ol-4-1', wordTh: 'ปีก', wordEn: 'wing', x: 56, y: 54 },
          { id: 'ol-4-2', wordTh: 'พระจันทร์', wordEn: 'moon', x: 76, y: 24 },
          { id: 'ol-4-3', wordTh: 'ป่า', wordEn: 'forest', x: 24, y: 30 },
          { id: 'ol-4-4', wordTh: 'นกฮูก', wordEn: 'Owl', x: 42, y: 48 },
        ],
      },
    ],
  },
];
