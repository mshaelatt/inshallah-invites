/* ============ VERSES TO CHOOSE FROM ============
   The designer's "Choose a verse" list (Faith & wording). Bible: King James Version. Bhagavad Gita: the Sanskrit verse with a plain English meaning.
   b = book group, n = name in the list, ayah = the verse, ayahMeaning, ayahRef, wed: true = shown under "For a wedding".
   Every text here was compared word for word with published editions; do the same for new ones. */
(function (W) {
  var B = { bible: 'Bible', gita: 'Bhagavad Gita', shloka: 'Shlokas', gurbani: 'Gurbani' };
  var L = [
    /* Bible: weddings */
    { b: 'bible', wed: true, n: 'Joined together', ayah: 'What therefore God hath joined together, let not man put asunder.', ayahRef: 'Mark 10:9' },
    { b: 'bible', wed: true, n: 'The greatest is love', ayah: 'And now abideth faith, hope, charity, these three; but the greatest of these is charity.', ayahRef: '1 Corinthians 13:13' },
    { b: 'bible', wed: true, n: 'Love never fails', ayah: 'Beareth all things, believeth all things, hopeth all things, endureth all things. Charity never faileth.', ayahRef: '1 Corinthians 13:7-8' },
    { b: 'bible', wed: true, n: 'He first loved us', ayah: 'We love him, because he first loved us.', ayahRef: '1 John 4:19' },
    { b: 'bible', wed: true, n: 'My beloved is mine', ayah: 'I am my beloved’s, and my beloved is mine.', ayahRef: 'Song of Solomon 6:3' },
    { b: 'bible', wed: true, n: 'Whom my soul loveth', ayah: 'I found him whom my soul loveth.', ayahRef: 'Song of Solomon 3:4' },
    { b: 'bible', wed: true, n: 'Many waters cannot quench love', ayah: 'Many waters cannot quench love, neither can the floods drown it.', ayahRef: 'Song of Solomon 8:7' },
    { b: 'bible', wed: true, n: 'Whither thou goest', ayah: 'Whither thou goest, I will go; and where thou lodgest, I will lodge: thy people shall be my people, and thy God my God.', ayahRef: 'Ruth 1:16' },
    { b: 'bible', wed: true, n: 'The bond of love', ayah: 'And above all these things put on charity, which is the bond of perfectness.', ayahRef: 'Colossians 3:14' },
    { b: 'bible', wed: true, n: 'Two are better than one', ayah: 'Two are better than one; because they have a good reward for their labour.', ayahRef: 'Ecclesiastes 4:9' },
    { b: 'bible', wed: true, n: 'A threefold cord', ayah: 'A threefold cord is not quickly broken.', ayahRef: 'Ecclesiastes 4:12' },
    { b: 'bible', wed: true, n: 'One flesh', ayah: 'Therefore shall a man leave his father and his mother, and shall cleave unto his wife: and they shall be one flesh.', ayahRef: 'Genesis 2:24' },
    { b: 'bible', wed: true, n: 'A good thing', ayah: 'Whoso findeth a wife findeth a good thing, and obtaineth favour of the LORD.', ayahRef: 'Proverbs 18:22' },
    { b: 'bible', wed: true, n: 'Love one another', ayah: 'This is my commandment, That ye love one another, as I have loved you.', ayahRef: 'John 15:12' },
    { b: 'bible', wed: true, n: 'As for me and my house', ayah: 'As for me and my house, we will serve the LORD.', ayahRef: 'Joshua 24:15' },
    /* Bible: every occasion */
    { b: 'bible', n: 'This is the day', ayah: 'This is the day which the LORD hath made; we will rejoice and be glad in it.', ayahRef: 'Psalm 118:24' },
    { b: 'bible', n: 'The LORD is good', ayah: 'For the LORD is good; his mercy is everlasting; and his truth endureth to all generations.', ayahRef: 'Psalm 100:5' },
    { b: 'bible', n: 'Trust in the LORD', ayah: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.', ayahRef: 'Proverbs 3:5' },
    { b: 'bible', n: 'Through Christ', ayah: 'I can do all things through Christ which strengtheneth me.', ayahRef: 'Philippians 4:13' },
    { b: 'bible', n: 'A new home', ayah: 'Except the LORD build the house, they labour in vain that build it.', ayahRef: 'Psalm 127:1' },
    { b: 'bible', n: 'Children are a gift', ayah: 'Lo, children are an heritage of the LORD: and the fruit of the womb is his reward.', ayahRef: 'Psalm 127:3' },
    { b: 'bible', n: 'For this child I prayed', ayah: 'For this child I prayed; and the LORD hath given me my petition which I asked of him.', ayahRef: '1 Samuel 1:27' },
    { b: 'bible', n: 'Christmas: good will', ayah: 'Glory to God in the highest, and on earth peace, good will toward men.', ayahRef: 'Luke 2:14' },
    { b: 'bible', n: 'Christmas: a Saviour is born', ayah: 'For unto you is born this day in the city of David a Saviour, which is Christ the Lord.', ayahRef: 'Luke 2:11' },
    /* Bhagavad Gita */
    { b: 'gita', wed: true, n: 'Nourish one another', ayah: 'देवान्भावयतानेन ते देवा भावयन्तु वः। परस्परं भावयन्तः श्रेयः परमवाप्स्यथ॥', ayahMeaning: 'Honour the divine, and may the divine sustain you; nourishing one another, you shall reach the highest good.', ayahRef: 'Bhagavad Gita 3.11' },
    { b: 'gita', wed: true, n: 'Fortune and victory', ayah: 'यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः। तत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम॥', ayahMeaning: 'Where Krishna, the Lord of yoga, is, and Arjuna the archer, there are fortune, victory, prosperity and right conduct.', ayahRef: 'Bhagavad Gita 18.78' },
    { b: 'gita', wed: true, n: 'I care for them', ayah: 'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते। तेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥', ayahMeaning: 'To those who worship Me with their whole heart, I bring what they need and keep safe what they have.', ayahRef: 'Bhagavad Gita 9.22' },
    { b: 'gita', wed: true, n: 'Never apart', ayah: 'यो मां पश्यति सर्वत्र सर्वं च मयि पश्यति। तस्याहं न प्रणश्यामि स च मे न प्रणश्यति॥', ayahMeaning: 'Whoever sees Me everywhere, and sees all in Me, is never lost to Me, nor am I ever lost to them.', ayahRef: 'Bhagavad Gita 6.30' },
    { b: 'gita', wed: true, n: 'Pearls on a thread', ayah: 'मत्तः परतरं नान्यत्किञ्चिदस्ति धनञ्जय। मयि सर्वमिदं प्रोतं सूत्रे मणिगणा इव॥', ayahMeaning: 'There is nothing higher than Me, Arjuna; all this is strung on Me like pearls on a thread.', ayahRef: 'Bhagavad Gita 7.7' },
    { b: 'gita', n: 'A leaf, a flower', ayah: 'पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति। तदहं भक्त्युपहृतमश्नामि प्रयतात्मनः॥', ayahMeaning: 'A leaf, a flower, a fruit or water: whatever a pure heart offers Me with love, I accept.', ayahRef: 'Bhagavad Gita 9.26' },
    { b: 'gita', n: 'In every heart', ayah: 'अहमात्मा गुडाकेश सर्वभूताशयस्थितः। अहमादिश्च मध्यं च भूतानामन्त एव च॥', ayahMeaning: 'I am the Self, Arjuna, seated in the heart of all beings; I am their beginning, their middle and their end.', ayahRef: 'Bhagavad Gita 10.20' },
    { b: 'gita', n: 'Kind to all', ayah: 'अद्वेष्टा सर्वभूतानां मैत्रः करुण एव च। निर्ममो निरहङ्कारः समदुःखसुखः क्षमी॥', ayahMeaning: 'Without hatred for any being, friendly and kind, free of “mine” and “I”, steady in sorrow and joy, and forgiving.', ayahRef: 'Bhagavad Gita 12.13' },
    { b: 'gita', n: 'Your work', ayah: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥', ayahMeaning: 'Your right is to the work alone, never to its fruits; do not act for the reward, nor be drawn to doing nothing.', ayahRef: 'Bhagavad Gita 2.47' },
    { b: 'gita', n: 'Knowledge', ayah: 'न हि ज्ञानेन सदृशं पवित्रमिह विद्यते। तत्स्वयं योगसंसिद्धः कालेनात्मनि विन्दति॥', ayahMeaning: 'Nothing in this world purifies like knowledge; one made perfect through yoga finds it within, in time.', ayahRef: 'Bhagavad Gita 4.38' },
    { b: 'gita', n: 'Lift yourself', ayah: 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्। आत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥', ayahMeaning: 'Lift yourself by yourself and never lower yourself; you alone are your own friend, and you alone your own foe.', ayahRef: 'Bhagavad Gita 6.5' },
    { b: 'gita', n: 'Take refuge in Me', ayah: 'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज। अहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः॥', ayahMeaning: 'Leave every other duty and take refuge in Me alone; I will free you from all sins. Do not grieve.', ayahRef: 'Bhagavad Gita 18.66' }
  ];
  W.VERSES = { books: B, list: L };
})(typeof window !== 'undefined' ? window : globalThis);
