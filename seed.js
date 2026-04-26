const { getDb, query, run } = require('./db/database');
const { v4: uuidv4 } = require('uuid');

const products = [
  // KALA STUDIO
  { id:'kala001', name:'Indigo Block Print Kurta', price:1499, brand:'Kala Studio', category:'Ethnic Wear', seller_handle:'@kala.studio', featured:1,
    image_url:'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80',
    description:'Hand block-printed indigo kurta crafted by third-generation artisans in Sanganer, Jaipur. Made from 100% breathable cotton fabric, this piece features intricate floral motifs inspired by Mughal gardens. Available in sizes XS to XXL. Each kurta is unique — minor variations are a mark of its handmade origin. Machine washable in cold water.',
    reviews:[
      {name:'Deepa R.', rating:5, comment:'The indigo is so rich and the block printing is absolutely exquisite. I wore it to a family puja and received so many compliments. Definitely ordering more!'},
      {name:'Sunita M.', rating:5, comment:'Quality is outstanding. You can tell it is handmade with love. The fit was perfect — I ordered my usual size.'},
      {name:'Priya K.', rating:4, comment:'Beautiful piece, shipped faster than expected. The colour is even more vibrant in person. Slight bleeding in first wash, which is normal for indigo.'},
    ]},
  { id:'kala002', name:'Mirror Work Anarkali Blouse', price:1199, brand:'Kala Studio', category:'Ethnic Wear', seller_handle:'@kala.studio', featured:0,
    image_url:'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
    description:'Festive mirror work blouse hand-embroidered by Kutch artisans. Each tiny mirror is individually sewn using the traditional sheesha technique. Pairs beautifully with a plain silk saree or sharara. Available in stitched (bust 34 to 42 inches) and unstitched variants. Ships within 5 to 7 days.',
    reviews:[
      {name:'Anjali S.', rating:5, comment:'Wore this for Diwali and I felt like a queen. The mirror work catches light so beautifully. Already recommended to 5 friends!'},
      {name:'Kavitha P.', rating:4, comment:'Stunning craftsmanship. The mirrors are securely stitched. Ordered unstitched and my tailor loved the quality of the fabric.'},
      {name:'Meera V.', rating:5, comment:'Exactly as shown. The detailing is incredible — you can tell how much work went into this.'},
    ]},
  { id:'kala003', name:'Ajrakh Print Coord Set', price:2199, brand:'Kala Studio', category:'Ethnic Wear', seller_handle:'@kala.studio', featured:0,
    image_url:'https://images.unsplash.com/photo-1594938298603-c8148c4b4357?w=800&q=80',
    description:'Matching coord set featuring authentic Ajrakh block printing from Kutch. Geometric patterns in natural indigo and madder red dyes on soft mulmul cotton. Includes a flowy top and wide-leg palazzo pants. One of our bestselling sets — limited stock each season.',
    reviews:[
      {name:'Riya T.', rating:5, comment:'This set is everything! Got so many DMs on Instagram asking where I got it from. The Ajrakh print is authentic and gorgeous.'},
      {name:'Anushka B.', rating:5, comment:'Perfect for a day out or a casual dinner. The mulmul is so light and comfortable even in the heat.'},
      {name:'Fatima N.', rating:4, comment:'Colour is gorgeous and true to photos. Slightly big around the waist but easily fixed by a tailor. Overall very happy!'},
    ]},

  // MITTI JEWELS
  { id:'mitti01', name:'Terracotta Hoop Earrings', price:349, brand:'Mitti Jewels', category:'Jewellery', seller_handle:'@mitti.jewels', featured:1,
    image_url:'https://images.unsplash.com/photo-1573408301185-9519f94ae5d6?w=800&q=80',
    description:'Handcrafted terracotta hoop earrings painted with natural pigments and sealed with a matte finish. Lightweight enough for all-day wear. Diameter: 5cm. Each pair is individually made and painted — small variations make every pair unique. Comes in a handmade jute gift pouch.',
    reviews:[
      {name:'Rhea M.', rating:5, comment:'So lightweight! I forget I am wearing them. The earthy tones go with literally everything in my wardrobe.'},
      {name:'Pooja S.', rating:5, comment:'Ordered for a friend\'s birthday and she absolutely loved them. The gift packaging is adorable too.'},
      {name:'Sanya K.', rating:4, comment:'Beautiful and unique. One earring had a tiny chip but the seller sent a replacement immediately. Great customer service!'},
    ]},
  { id:'mitti02', name:'Clay Bead Statement Necklace', price:649, brand:'Mitti Jewels', category:'Jewellery', seller_handle:'@mitti.jewels', featured:0,
    image_url:'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80',
    description:'Bold statement necklace featuring hand-rolled clay beads in terracotta, sage and cream. Strung on a durable nylon thread with a brass lobster clasp. Length: 18 inches with a 2-inch extender. Perfect for ethnic and fusion outfits. Each necklace is unique — colours may vary slightly.',
    reviews:[
      {name:'Nidhi R.', rating:5, comment:'This necklace is a conversation starter everywhere I go. So many people ask me where I bought it!'},
      {name:'Tara B.', rating:5, comment:'Quality is fantastic. The beads are smooth and the clasp is sturdy. Wore it to a wedding and got so many compliments.'},
      {name:'Leila A.', rating:4, comment:'Beautiful colours and well-made. The thread is thick and strong. Only wish it came in more length options.'},
    ]},
  { id:'mitti03', name:'Oxidised Silver Jhumkas', price:849, brand:'Mitti Jewels', category:'Jewellery', seller_handle:'@mitti.jewels', featured:0,
    image_url:'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=800&q=80',
    description:'Traditional jhumka earrings in oxidised silver finish with intricate filigree work. Inspired by South Indian temple jewellery. The bell-shaped drops have a delicate jingle. Hypoallergenic hooks. Dimensions: 5cm drop length. A staple for every ethnic wardrobe.',
    reviews:[
      {name:'Divya N.', rating:5, comment:'These are the most beautiful jhumkas I own. The oxidised finish is perfect — not too shiny, very authentic looking.'},
      {name:'Preethi V.', rating:5, comment:'Perfect weight, perfect size. They do not pull on my ears at all. Wore them for 8 hours at a wedding — zero discomfort.'},
      {name:'Archana M.', rating:4, comment:'Love the design. Exactly like the photo. The hook is very comfortable. Will definitely be back for more!'},
    ]},

  // CHAI CHRONICLES
  { id:'chai001', name:'Masala Chai Discovery Box', price:649, brand:'Chai Chronicles', category:'Food & Wellness', seller_handle:'@chaichronicles', featured:1,
    image_url:'https://images.unsplash.com/photo-1561336526-2914f13ceb36?w=800&q=80',
    description:'A curated box of 6 artisan chai blends sourced from small tea gardens across India — Cardamom Kashmiri, Saffron Rose, Tulsi Ginger, Chocolate Mint, Masala Classic, and Lemongrass Honey. Each blend comes in a 30g kraft pouch (approx. 15 cups). No artificial flavours. A perfect gift for the chai lover in your life.',
    reviews:[
      {name:'Naina G.', rating:5, comment:'This box is absolutely wonderful. Every blend is unique and the quality is outstanding. The Saffron Rose is now my morning ritual!'},
      {name:'Suresh P.', rating:5, comment:'Gifted this to my mother and she calls every day to tell me how much she loves it. Worth every rupee.'},
      {name:'Asha T.', rating:5, comment:'The packaging is beautiful and the teas are fragrant and fresh. The masala classic is better than anything I have had before.'},
    ]},
  { id:'chai002', name:'First Flush Darjeeling Set', price:899, brand:'Chai Chronicles', category:'Food & Wellness', seller_handle:'@chaichronicles', featured:0,
    image_url:'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=80',
    description:'Exquisite first flush Darjeeling tea from a single estate in the Makaibari garden. The 2024 spring harvest. Notes of muscatel, fresh grass, and light floral. Comes with a handloom cotton muslin brewing bag and a tasting card. 100g loose leaf.',
    reviews:[
      {name:'Rohan D.', rating:5, comment:'As a tea enthusiast, this is the real deal. The muscatel notes are unmistakable. Ships quickly and is very well packaged.'},
      {name:'Kamini S.', rating:4, comment:'Delicate and aromatic. Exactly what first flush should be. The muslin bag is a lovely addition. Will re-order when this runs out.'},
      {name:'Vikram B.', rating:5, comment:'I have bought Darjeeling from many places but this is the best quality I have had. The tasting notes are accurate — beautiful cup.'},
    ]},
  { id:'chai003', name:'Cold Brew Herbal Kit', price:549, brand:'Chai Chronicles', category:'Food & Wellness', seller_handle:'@chaichronicles', featured:0,
    image_url:'https://images.unsplash.com/photo-1499638673689-79a0b5115d87?w=800&q=80',
    description:'Beat the heat with our cold brew herbal kit — 4 blends designed specifically for cold steeping. Hibiscus Mint, Lemon Tulsi, Rose Chamomile, and Cucumber Fennel. Just steep in cold water for 6 to 8 hours. No caffeine, no boiling needed. Comes with a glass bottle perfect for cold brew.',
    reviews:[
      {name:'Manasi K.', rating:5, comment:'Game changer for summers! The Hibiscus Mint is my absolute favourite. I make a big batch on Sundays for the whole week.'},
      {name:'Aditya R.', rating:4, comment:'Love the concept and the flavours. The glass bottle is a great bonus. Would love a refill pack option!'},
      {name:'Shreya V.', rating:5, comment:'So refreshing and healthy. All four flavours are distinct and delicious. The packaging is premium and eco-friendly.'},
    ]},

  // RANG COLLECTIVE
  { id:'rang001', name:'Warli Art Canvas Tote', price:449, brand:'Rang Collective', category:'Accessories', seller_handle:'@rang.collective', featured:1,
    image_url:'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80',
    description:'Natural canvas tote bag featuring hand-painted Warli tribal art depicting scenes of village life — harvest, dance, and community. Painted by Warli artists from Palghar, Maharashtra. Cotton canvas, reinforced stitching, inner pocket. Dimensions: 40cm x 35cm with 60cm handles. Spot clean only to preserve the painting.',
    reviews:[
      {name:'Tanya M.', rating:5, comment:'This tote is so beautiful I almost do not want to use it! The Warli painting is detailed and the canvas is very sturdy.'},
      {name:'Rani S.', rating:5, comment:'Love that it supports real tribal artists. The bag is spacious and the handles are comfortable. Gets so much attention everywhere I go!'},
      {name:'Gayatri P.', rating:4, comment:'Great quality and a meaningful purchase. The art is authentic and beautifully done. Wish it came in more sizes.'},
    ]},
  { id:'rang002', name:'Madhubani Silk Potli Bag', price:799, brand:'Rang Collective', category:'Accessories', seller_handle:'@rang.collective', featured:0,
    image_url:'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80',
    description:'Handpainted Madhubani art on dupion silk potli bag. Features a fish motif — a symbol of prosperity in Mithila tradition — hand-painted by an artist from Bihar. Gold cord closure. Inner lining in contrasting silk. Dimensions: 20cm x 16cm. Perfect for weddings, festivals, and as a gift.',
    reviews:[
      {name:'Pallavi R.', rating:5, comment:'Carried this to my cousin\'s wedding and it was the talk of the table. The Madhubani painting is intricate and vibrant.'},
      {name:'Shreya N.', rating:5, comment:'A work of art! The silk is gorgeous and the cord closure is sturdy. Beautifully packaged too — came in tissue paper with a card.'},
      {name:'Meghna T.', rating:4, comment:'Really lovely bag. The fish motif is charming. Slightly smaller than I expected but perfect for holding my phone and essentials.'},
    ]},
  { id:'rang003', name:'Kalamkari Laptop Sleeve', price:999, brand:'Rang Collective', category:'Accessories', seller_handle:'@rang.collective', featured:0,
    image_url:'https://images.unsplash.com/photo-1547949003-9792a18a2601?w=800&q=80',
    description:'Protect your 13 or 15 inch laptop in style with this hand-painted Kalamkari sleeve from Srikalahasti, Andhra Pradesh. Natural vegetable dyes on cotton. Features a tree of life motif with birds and animals. Padded inner lining. Front zip pocket. A functional piece of art for the modern professional.',
    reviews:[
      {name:'Arun K.', rating:5, comment:'Such a unique and beautiful sleeve. Fits my MacBook 14 perfectly. I get compliments in every meeting about it!'},
      {name:'Smita V.', rating:4, comment:'Love the concept and execution. The kalamkari art is authentic and detailed. The padding is adequate for protection.'},
      {name:'Ritesh M.', rating:5, comment:'Ordered for my wife and she is obsessed. The craftsmanship is outstanding and it arrived really well packaged.'},
    ]},

  // GHAR DECOR
  { id:'ghar001', name:'Macrame Boho Wall Hanging', price:1199, brand:'Ghar Decor', category:'Home Decor', seller_handle:'@ghardecor', featured:1,
    image_url:'https://images.unsplash.com/photo-1578898886225-c7c894047899?w=800&q=80',
    description:'Large macrame wall hanging hand-knotted with 100% natural cotton rope. Features a boho-chic chevron pattern with trailing fringe. Width: 60cm, Length: 90cm including fringe. Comes with a wooden dowel for hanging. Each piece takes 6 to 8 hours to make. A statement piece for any living room, bedroom, or cafe.',
    reviews:[
      {name:'Ishaan G.', rating:5, comment:'This transformed our living room! The texture and the natural cotton colour are perfect. Took exactly 3 minutes to hang.'},
      {name:'Priya S.', rating:5, comment:'Ordered for our new home and could not be happier. It is even more beautiful in person — the knotwork is so precise.'},
      {name:'Aliya R.', rating:4, comment:'Beautiful wall hanging. Shipping was a bit slow but worth the wait. The fringe is long and lush — adds such warmth to the room.'},
    ]},
  { id:'ghar002', name:'Handthrown Ceramic Planter Trio', price:1099, brand:'Ghar Decor', category:'Home Decor', seller_handle:'@ghardecor', featured:0,
    image_url:'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&q=80',
    description:'Set of 3 handthrown ceramic planters in earthy tones — terracotta, sage, and cream. Made on a pottery wheel by artisans in Khurja, UP. Each planter has a drainage hole and a matching saucer. Sizes: Small (10cm), Medium (14cm), Large (18cm). Food-safe glaze. Perfect for succulents, herbs, and small indoor plants.',
    reviews:[
      {name:'Deepti N.', rating:5, comment:'These are exactly what my kitchen windowsill needed! The earthy tones are so calming and the quality is excellent.'},
      {name:'Kiran B.', rating:5, comment:'Beautiful planters. The fact that they come with saucers is a big plus. The terracotta one is my favourite — it ages so well.'},
      {name:'Manisha G.', rating:4, comment:'Really well made. The glaze is smooth and even. One of the saucers had a small crack but the seller replaced it immediately.'},
    ]},
  { id:'ghar003', name:'Block Print Linen Cushion Covers', price:599, brand:'Ghar Decor', category:'Home Decor', seller_handle:'@ghardecor', featured:0,
    image_url:'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
    description:'Set of 2 linen cushion covers with hand block-printed geometric patterns in natural indigo dye. Size: 45cm x 45cm. Invisible zip closure. Linen-cotton blend for a premium feel. Pre-washed to prevent shrinkage. The block-print variation on each piece is a feature, not a flaw — it is what makes them handmade.',
    reviews:[
      {name:'Aparna V.', rating:5, comment:'These cushion covers elevated my entire sofa corner! The linen is thick and luxurious. Love how each one is slightly different.'},
      {name:'Sangeeta M.', rating:4, comment:'Very good quality. The indigo colour is deep and rich. Wash carefully in cold water and they stay perfect.'},
      {name:'Devika T.', rating:5, comment:'Bought 2 sets — they look so coordinated and beautiful. Much better quality than similar products I have seen in stores.'},
    ]},
];

getDb().then(() => {
  // Clean old weak products
  run('DELETE FROM reviews WHERE product_id IN ("cddef202","7813bd1b","demo1234","kala003","chai003","rang003","ghar003","mitti03")');
  run('DELETE FROM products WHERE id IN ("cddef202","7813bd1b","demo1234")');

  let added = 0, updated = 0;
  products.forEach(p => {
    const exists = query('SELECT id FROM products WHERE id=?', [p.id]);
    if (exists.length) {
      run('UPDATE products SET name=?,price=?,image_url=?,description=?,brand=?,category=?,seller_handle=?,featured=? WHERE id=?',
        [p.name, p.price, p.image_url, p.description, p.brand, p.category, p.seller_handle, p.featured||0, p.id]);
      updated++;
    } else {
      run('INSERT INTO products (id,name,price,image_url,description,brand,category,seller_handle,featured) VALUES (?,?,?,?,?,?,?,?,?)',
        [p.id, p.name, p.price, p.image_url, p.description, p.brand, p.category, p.seller_handle, p.featured||0]);
      added++;
    }
    run('DELETE FROM reviews WHERE product_id=?', [p.id]);
    p.reviews.forEach(r => {
      run('INSERT INTO reviews (id,product_id,reviewer_name,rating,comment) VALUES (?,?,?,?,?)',
        [uuidv4(), p.id, r.name, r.rating, r.comment]);
    });
  });

  const total = query('SELECT COUNT(*) as n FROM products')[0];
  const byBrand = query('SELECT brand, COUNT(*) as n FROM products GROUP BY brand ORDER BY brand');
  const reviews = query('SELECT COUNT(*) as n FROM reviews')[0];
  console.log('Added:', added, '| Updated:', updated);
  console.log('Total products:', total.n, '| Total reviews:', reviews.n);
  byBrand.forEach(b => console.log(' ', b.brand, '->', b.n, 'products'));

  // Print shareable links
  console.log('\nSample product links:');
  ['kala001','mitti01','chai001','rang001','ghar001'].forEach(id => {
    const p = query('SELECT name FROM products WHERE id=?', [id]);
    if (p.length) console.log(' /p/' + id, '-', p[0].name);
  });
}).catch(console.error);
