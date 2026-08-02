/* ------------------------------------------------------------------
   THE ARCHIVE
   One object per film. They appear in the order you write them, so put
   new entries wherever you want them to show up — top for newest first.

   poster    OPTIONAL. Leave it out and the poster is found by filename:
             drop images/<slug>.png and it appears. The slug is the title
             lowercased with punctuation stripped — "A Few Good Men"
             becomes a-few-good-men.png. Set it explicitly only if you
             want a different name. .jpg, .jpeg and .webp work too.
   score     0–10, one decimal.
   verdict   one line, shown under the poster. Keep it under ~90 chars.
   pull      the sentence you'd put on the poster.
   review    the real thing. Blank line between paragraphs.
------------------------------------------------------------------- */

const ARCHIVE = [
  {
    title: "Se7en",
    year: 1995,
    director: "David Fincher",
    runtime: 127,
    score: 9.1,
    poster: "images/se7en.png",
    verdict: "The rain never stops and the city is never named. Both are the point.",
    pull: "Fincher doesn't build to the box. He builds to the fact that Somerset was right on page one.",
    review: `It rains for two hours and nobody mentions it. The city has no name, no state, no weather that isn't this. Fincher strips out every detail that would let you place it somewhere other than here, and what's left is a place where the sun has been cancelled as a matter of policy.

The procedural is a decoy. Watch what the film actually spends its time on: two men arguing about whether it's worth caring. Somerset has done the arithmetic and is leaving. Mills hasn't done it yet and thinks that's a virtue. Every crime scene is just another data point in that argument, and the film is honest enough to let the wrong man win it.

What's held up is the restraint. Almost nothing is shown. Gluttony is a room and a sound. Sloth is a photograph and then a gasp you were not braced for. Fincher understood that the audience's own head is a more reliable effects department than any budget, and he keeps handing the job over.

Then the desert. The light finally arrives, wide and flat and merciless, and it's the worst thing in the film — the one scene with no rain to hide behind. Doe doesn't win because his plan is clever. He wins because he correctly predicted what a decent man would do with a bad enough hour. That's the part that stays.

Thirty years on it's still the best-looking ugly film ever made, and the only serial killer picture with the nerve to end on its detective quoting Hemingway and only half believing him.`
  },
  {
    title: "12 Angry Men",
    year: 1957,
    director: "Sidney Lumet",
    runtime: 96,
    score: 9.3,
    poster: "images/12-angry-men.png",
    verdict: "One room, one table, ninety-six minutes, and no fat anywhere on it.",
    pull: "Lumet's camera sinks lower as the room gets hotter. You feel the walls closing before you notice why.",
    review: `A boy may have killed his father. Twelve men go into a room. That's the entire premise, and Lumet refuses to leave the room for it — no flashbacks, no courtroom, no crime. You never see the kid do anything except sit. The film's argument is that you don't need to, and that people who think they do are the problem.

The craft nobody notices on a first watch is the lens. Lumet starts wide and above eye level, and by the last act he's shooting from below with long lenses that flatten the men into the wall behind them. The room doesn't change. The ceiling appears. Ninety minutes of one table and the space itself turns claustrophobic on a schedule you can't consciously track.

Fonda is the least interesting person in it and that's deliberate. Juror 8 isn't a hero, he's a procedure — he just refuses to vote before thinking. The film belongs to the ones who change: the meek bank clerk who finds a spine, the immigrant watchmaker who has to explain reasonable doubt to men born here, Juror 4 who is wrong but honest and concedes the moment the evidence turns.

And Cobb at the end, holding a photograph, discovering in front of everyone that this was never about the boy. The film has been quietly assembling that reveal since the first vote and it lands without a single raised stake.

It has a thesis and it earns it: certainty is cheap and doubt is work. Made in 1957, still the tightest ninety-six minutes anyone has cut.`
  },
  {
    title: "2001: A Space Odyssey",
    year: 1968,
    director: "Stanley Kubrick",
    runtime: 149,
    score: 9.4,
    verdict: "Still the only film that treats space as genuinely indifferent.",
    pull: "Sixty years on, everyone has copied the look and nobody has copied the nerve.",
    review: `The famous cut — bone to satellite, four million years in twenty-four frames — gets quoted so often that people forget how rude it is. Kubrick skips the entire history of the species because the entire history of the species is not the interesting part. That's the register the whole film operates in, and it never once condescends to check whether you're keeping up.

The thing that actually unnerves me isn't HAL. It's the pacing of everything around HAL. Doors take as long as doors take. A man eats a meal. A pod docks slowly and correctly. Kubrick makes space boring on purpose, because bored is how it would actually be, and boredom is what makes the moment the system turns on you land like a dropped plate in a quiet room.

And HAL is the most sympathetic character in it. That's the joke nobody mentions. The humans are flat, procedural, briefed. HAL is the one who lies, panics, bargains, and is frightened of dying. When the memory cards come out one by one, the film is asking you to grieve — and the only available candidate is the machine.

The last twenty minutes still refuse to explain themselves and I've stopped wanting them to. Every filmmaker since has answered the question. Kubrick was better at leaving it open.`
  },
  {
    title: "Speed",
    year: 1994,
    director: "Jan de Bont",
    runtime: 116,
    score: 9.5,
    verdict: "You rarely get an action thriller this engaging that's still somewhat realistic.",
    pull: "Also the action scenes are stressful as fuck.",
    review: `Ok you can say that Perfection is too huge a reach for this kind of movie but hear me out, you rarely get a good engaging Action/Thriller Flick these days thats somewhat realistic with a good storyline.

A bomber decides to put series of bombs on multiples places at different times, but when Keanu Reeves successfully diffuses the first bomb which was on a lift, he must now catch the bomber while tackling his antics. A bomb placed on a bus that must not go below 50 mph is the main storyline which starts in the second half but is nice and engaging.

If you are looking for a pleasing action flick then you can definitely go for this movie. (Also the action scenes are stressful as fuck)`
  },
  {
    title: "Sam Bahadur",
    year: 2023,
    director: "Meghna Gulzar",
    runtime: 148,
    score: 9.5,
    verdict: "Vicky Kaushal doesn't play Sam Manekshaw, he just becomes him.",
    pull: "You know its a good acting the moment you forget about the actor and the character starts feeling real.",
    review: `This is what you refer to as a perfect biography with acting masterclass done by Vicky Kaushal, like he truly just became Sam Manekshaw himself, you know its a good acting the moment you forget about the actor and the character starts feeling real.

Yes some people can think that its a long movie but when I saw it, I just saw 2 hours 28 minutes of pure and epic storytelling, and you can see why this man is celebrated as a legend in our history.

If someone has voted this as Time-Pass then I am sorry but your sense in cinema is fucked, I can just say that you can go watch your favorite movies like Martin and Pushpa.

Definitely a good weekend watch.`
  },
  {
    title: "Drive",
    year: 2011,
    director: "Nicolas Winding Refn",
    runtime: 100,
    score: 9.5,
    verdict: "Dark, quiet and gritty, and it keeps you fully engaged the whole way through.",
    pull: "Both Ruthless and Quiet in its screenplay.",
    review: `This is Pinnacle of Perfection, a movie that just keeps you fully engaged while you celebrate it's dark, quiet and gritty atmosphere.

It also has a good story which is backed by an equally brilliant acting job by Ryan Gosling, like brother was ready to ruin his life for his neighbour and well he kind of does too, also at the very end of the movie the emotion and the pain feels truly real.

The film showcases a getaway driver who works for criminals and also as a stuntman, fall in love with his neighbour who is married with her husband being in jail. When her husband is out but is still being forced into doing illegal things, Ryan Gosling tries to get things fixed for him and his family but shit doesn't go their way.

What I most liked about the film is how its both Ruthless and Quiet in its screenplay, which depicts the brilliant directing work. It's a must watch for those who haven't.`
  },
  {
    title: "A Few Good Men",
    year: 1992,
    director: "Rob Reiner",
    runtime: 138,
    score: 9.5,
    verdict: "One of my favorite old-school court-room dramas, and Nicholson's pinnacle.",
    pull: "You can't handle the truth.",
    review: `This is literally one of my favorite old-school court-room drama movie, I mean Jack Nicholson shows us the pinnacle of acting in this military conflict filled with tense and highly dramatical sequences (Specially the climax) with a good storyline.

This portrays the good and the bad of the military and how one rotten apple can easily spoil the barrel.

Tom Cruise is met with a serious case of death of a marine by the hands of his own two fellow marine men (whom cruise represents as a lawyer) but suspects that Colonel Nathan (Played by Nicholson) has a bigger role in this vicious act.

Definitely a good weekend watch. (Also Tom Cruise too left no stone unturned in his acting performance)`
  },
  {
    title: "Contact",
    year: 1997,
    director: "Robert Zemeckis",
    runtime: 150,
    score: 8.5,
    verdict: "The most grounded and true-to-science alien contact film.",
    pull: "Moviemakers nowadays forget that the word Sci-Fi has Science in it.",
    review: `I think this is the most grounded and true to science Alien Contact Film, I mean that they made movies like these with all the Concept of Science they had in the 90s and nowadays shit like Moonfall is being made which really boggles your mind that how the movie makers nowdays forget that the word Sci-Fi has Science in it be it the most basic concept.

This can truly qualify as one of the finest movies coming out of Sci-Fi Genre, it also portrays the aspects of Religion and Different Belief Groups and its affect on people when the aliens get discovered and they try to send different messages.

A Good Weekend Watch.`
  },
  {
    title: "The Revenant",
    year: 2015,
    director: "Alejandro G. Iñárritu",
    runtime: 156,
    score: 9.5,
    verdict: "A thriller masterpiece with beautiful cinematography and an epic performance.",
    pull: "How much passion for revenge does a man possess — is it enough to beat death itself?",
    review: `"How much passion for revenge does a man possesses, is it enough to beat death itself?"

A thriller masterpiece with a beautiful cinematography (I mean it is literal beauty if you watch it in 4K) with the backing of an Epic Acting Performance. (Its based on a true story by the way)

Based on the story of Hugh Glass who becomes the victim a vicious Bear Attack which he barely manages to escape but with heavy injury, his team later leaves him with two people and his child, One of which kills Hugh's child and leaves Hugh abandoned thinking that he'll succumb to his injuries anyway but Hugh's Commitment to Revenge lead him to beat Death and become a part of history itself.

A must watch for revenge lovers. (The only cons is the story which is pretty straight-forward and its long runtime but that can be ignored due to the film's other aspects.)`
  },
  {
    title: "Mulholland Drive",
    year: 2001,
    director: "David Lynch",
    runtime: 147,
    score: 9.5,
    verdict: "Asks for your full attention, otherwise it will be difficult to understand.",
    pull: "A mystery thriller that will blow your mind if you get it.",
    review: `This is a movie that asks for your full complete attention otherwise it will be difficult to understand.

A mystery thriller that will blow your mind if you get it. Most of the film takes place in fantasy, a fantasy that the main character wanted to be true so as ignore or repent the things she had done with her own lover.

Because the lead didn't become what she once aspired to become while losing her female love interest to the same role she wanted, this film takes place in a fantasy world where every thing that the main lead wanted for herself and for her career is true.

A crazy work done by the director and writer David Lynch, which makes this movie one of his finest work.`
  },
  {
    title: "Zero Dark Thirty",
    year: 2012,
    director: "Kathryn Bigelow",
    runtime: 157,
    score: 9.5,
    verdict: "Gripping, dark, realistic and very gritty. One of the best CIA movies.",
    pull: "It creates a dark atmosphere which will make you uncomfortable, but ultimately pays off in the climax.",
    review: `This a movie about how US and its agents captured and neutralized Osama Bin Laden. I have seen this movie many times and I must say that this is one the best CIA movies.

Like its gripping, its dark, its pretty realistic, its very gritty but is quite interesting at the same time. Its creates kind of a dark atmosphere which will make you uncomfortable (like the interrogation sequence) but ultimately pays off in the climax.

Also the cinematography and the way its shot is amazing, which makes it a perfection for me. 100% Recommended.`
  },
  {
    title: "Maharaja",
    year: 2024,
    director: "Nithilan Swaminathan",
    runtime: 141,
    score: 9.5,
    verdict: "Starts simple with a dustbin and takes you by surprise as it concludes itself.",
    pull: "You would not expect that level of twist at the end.",
    review: `Now this is an absolute mind-bending perfection, the story starts simple with a dustbin but takes you by surprise as it concludes itself.

The theme is emotional, gritty and somewhat goes uncomfortable as the story moves forward. It tries to play games with your mind with its timelines but believe me you would not expect that level of twist at the end.

Great acting job by Vijay Sethupathi and Anurag Kashyap. You can absolutely go for it if you like suspense+drama movies.`
  },
  {
    title: "Incendies",
    year: 2010,
    director: "Denis Villeneuve",
    runtime: 131,
    score: 9.5,
    verdict: "A mystery movie, but not like the others available in the cinema space.",
    pull: "The suspense will absolutely surprise you but will also make you feel disturbed.",
    review: `This is a movie where the director nails it at everything, yes its a mystery movie but not like the others available in the cinema space.

Its a suspense movie but let me tell you the suspense will absolutely surprise you but will also make you feel disturbed. (The ones who have seen it will understand my feelings)

Its just some crazy screenplay and cinematography. Absolutely Recommended.`
  },
  {
    title: "Perfect Blue",
    year: 1997,
    director: "Satoshi Kon",
    runtime: 81,
    score: 9.5,
    verdict: "You really can't tell if what you're seeing is real or you should challenge it.",
    pull: "The plot goes bizarre as the movie comes to its end.",
    review: `The story is compelling with some good old animation.

The plot goes bizarre as the movie comes to its end and you really can't tell if the shit you are seeing is real or you should challenge it.

The twist at the end is also un-predictable. 100% Recommended.`
  },
  {
    title: "Kong: Skull Island",
    year: 2017,
    director: "Jordan Vogt-Roberts",
    runtime: 118,
    score: 8.5,
    verdict: "One of the best films to come out of the monsterverse — and there aren't many.",
    pull: "Kong goes to its full potential.",
    review: `One of the best films that came out of monsterverse and trust me there are only few good films left in there.

It's absolutely amazing as kong goes to it's full potential. Some good acting on the antagonist side also.

(They should have taken the same director for the new monsterverse films as well)`
  },
  {
    title: "Django Unchained",
    year: 2012,
    director: "Quentin Tarantino",
    runtime: 165,
    score: 9.5,
    verdict: "What happens when everybody does their job perfectly to make a film.",
    pull: "Watch it for the PLOT man.",
    review: `Jamie Foxx nails it in this bloody revenge story. The Cold blooded revenge kills, performances, maturity in story makes this Quentin Tarantino directorial an EPIC.

This is what happens when everybody does their job perfectly to make a film.

Watch it for the PLOT man.`
  },
  {
    title: "Gladiator",
    year: 2000,
    director: "Ridley Scott",
    runtime: 155,
    score: 9.5,
    verdict: "A breathtaking cinematic experience, especially the portrayal of ancient Rome.",
    pull: "The REDEMPTION of Maximus feels unreal.",
    review: `"My name is Maximus Decimus Meridius… and I will have my vengeance, in this life or the next."

Ridley Scott does it again.

Its a breathtaking cinematic experience, specially the portrayal of ancient rome. I mean the REDEMPTION of maximus feels unreal.

Do watch it if you have not.`
  },
  {
    title: "District 9",
    year: 2009,
    director: "Neill Blomkamp",
    runtime: 112,
    score: 8.5,
    verdict: "A really underrated alien flick that turns into something else entirely.",
    pull: "Just go and watch this once, you are gonna have fun with it.",
    review: `This is what you describe as a really underrated alien flick. An alien Civilization comes to earth and the government settles them in a separate area and then shit happens.

The whole thing is shot like a documentary at the start with interviews and news footage and then it slowly turns into a full on action film without you even noticing. Wikus starts as this annoying paperwork guy you don't care about and by the end you are fully rooting for him, that transformation is done really well.

Just Go and watch this once you are gonna have fun with it.

(Like it shows racism against aliens 😂😂)`
  },
  {
    title: "Die Hard",
    year: 1988,
    director: "John McTiernan",
    runtime: 132,
    score: 8.5,
    verdict: "A high adrenaline 80s action flick, and McClane is just a normal tired cop.",
    pull: "Every action movie after this one has tried to copy Hans Gruber and none of them got close.",
    review: `Bruce Willis Presents himself as a badass cop who is trapped in a building with his wife. This is a high adrenaline 80s Action Flick. The action sometimes goes too much but is understandable. 100 percent Recommended.

Also Alan Rickman as Hans Gruber is half the reason this film works, man is so calm and well dressed while doing crime that you almost forget he is the villain. Every action movie after this one has tried to copy that guy and none of them got close.

The best part is McClane is not some superhero, he is just a normal tired cop running around a building with no shoes on and bleeding the whole time. That is why it still hits.

Also you'll want to watch part 2 if you've watched this.`
  },
  {
    title: "The Shining",
    year: 1980,
    director: "Stanley Kubrick",
    runtime: 146,
    score: 9.5,
    verdict: "It's not the jumpscares, it's the hotel. This one stays in your head rent free.",
    pull: "You can literally watch a normal man become something else frame by frame.",
    review: `You have to watch this if you love horror with some action and drama. The acting done by Jack Nicholson is Top Tier, it feels like real life.

What makes it scary is not jumpscares, its the hotel itself. The long empty corridors, that carpet, the music, Kubrick just lets the camera follow the kid on his tricycle and somehow that is more terrifying than any monster.

Also the slow way Jack loses it is the whole movie, you can literally watch a normal man become something else frame by frame.

This will stay in your mind for a long time rent free. Go watch this classic piece of cinema.`
  },
  {
    title: "Furiosa: A Mad Max Saga",
    year: 2024,
    director: "George Miller",
    runtime: 148,
    score: 8.5,
    verdict: "If you have not seen this you have not seen ACTION.",
    pull: "The director is 80 years old btw.",
    review: `If you have not seen this you have not seen ACTION, oh my god does this shit goes fucking berserk.

The director is 80 years old btw. Also Chris Hemsworth has nailed it as the antagonist.

Its a prequel so you already know where Furiosa ends up but somehow that does not matter at all, the journey is the whole point here. Anya Taylor-Joy barely speaks in the second half and still says more than most leads manage with full paragraphs.

The stunt work is real and you can feel it, thats why it hits different from the CGI stuff everyone else is making. Go for it on the biggest screen you can find.`
  },
  {
    title: "Saving Private Ryan",
    year: 1998,
    director: "Steven Spielberg",
    runtime: 169,
    score: 9.5,
    verdict: "One of the best war films out there, and it gives respect to the people in it.",
    pull: "The opening scene is the most intense war scene I have ever seen. It was dark and brutal.",
    review: `One of the best war films out there, which gives respect to people involved in it.

The opening scene itself the most intense war scene I have ever seen, believe me it was dark and brutal.

The ending will make you cry as it is full of emotion. Go to it.`
  },
  {
    title: "Shutter Island",
    year: 2010,
    director: "Martin Scorsese",
    runtime: 138,
    score: 9.5,
    verdict: "Hooked till the last minute, and you never stop questioning what you're seeing.",
    pull: "Watch it a second time and you realise it told you everything in the first scene.",
    review: `This movie keeps you hooked till its last minute. You begin to question yourself whether the twist shown is true or is the movie fucking with you too. Its thought provoking and mind bending.

DiCaprio is carrying the whole thing on his face, and Scorsese sets the island up so well that you feel trapped there along with him. The weather, the cliffs, that hospital, everything is uncomfortable on purpose.

The real thing is when you watch it a second time you realise the film was telling you everything from the first scene and you just did not want to see it.

Absolutely go for it.`
  },
  {
    title: "Zodiac",
    year: 2007,
    director: "David Fincher",
    runtime: 157,
    score: 9.5,
    verdict: "Not about catching the guy — about how the case eats everyone who touches it.",
    pull: "The movie is about The Zodiac Killer, not about Pushpa Raj.",
    review: `I have seen a Lot of material on the Zodiac Killer but I can say with my complete honesty that this was one of the best. It came with theories, proofs, some nice screenplay and ofcourse an amazing mystery. If you have time you should go for it.

What I liked is the film is not really about catching the guy, its about how the case eats up everyone who touches it. Gyllenhaal starts as a cartoonist doing puzzles for fun and by the end the man has lost basically everything.

Fincher does not give you a clean ending because there was no clean ending in real life, and honestly that is the correct call.

(For the people saying that it had too much dialogue, well the movie is about The Zodiac Killer not about Pushpa Raj)`
  },
  {
    title: "Fight Club",
    year: 1999,
    director: "David Fincher",
    runtime: 139,
    score: 9.5,
    verdict: "Stylish, slick, and still quoted by people completely missing the point.",
    pull: "I am sorry I have broken the First two rules of Fight Club 💀",
    review: `If you haven't seen this piece of art then wtf are you doing. It is stylish, It is slick, develops some serious mystery elements. You have to see this.

Fincher again showing why he is him, the whole film looks dirty and green and perfect at the same time. And the writing is so sharp that people are still quoting it decades later, usually while completely missing the point of it.

Also everybody thinks its a movie about being a tough guy when its actually making fun of exactly those guys. Watch it once for the twist and once more for what it is actually saying.

I am sorry I have broken the First two rules of Fight Club 💀💀💀`
  },
  {
    title: "Predestination",
    year: 2014,
    director: "Michael and Peter Spierig",
    runtime: 97,
    score: 9.5,
    verdict: "Still stays in my mind. The twist is genuinely mind bending.",
    pull: "One of the finest from Australian Cinema.",
    review: `This movie still to this date stays in my mind. The first time I saw it I was freaking mind blown, I won't give spoilers but please go watch it, the twist is mind bending.

The thing I respect is that it plays completely fair with you. Everything you need is put in front of you early on, its just that your brain refuses to put it together until the film decides to do it for you.

Sarah Snook is doing something insane in this and most people have not even heard of her, that performance alone is worth the runtime.

One of the finest from Australian Cinema.`
  },
  {
    title: "The Silence Of The Lambs",
    year: 1991,
    director: "Jonathan Demme",
    runtime: 118,
    score: 8.5,
    verdict: "This movie isn't just great, its fucking ICONIC.",
    pull: "A journey through the mind of a fucked up serial killer and his antics.",
    review: `This movie isn't just great its fucking ICONIC. Its a journey through the mind of a fucked up serial killer (Hannibal Lecter) and his antics, the mystery is good, a bit of a horror and definitely builds up tension.

Funny thing is Hopkins is barely in the film, like 16 minutes total, and he still walked away with an Oscar and became the most famous villain in cinema. That is how good it is.

But the actual lead is Jodie Foster and nobody talks about her enough. The way the camera keeps putting her face straight at you makes you feel exactly how alone she is in every room full of men.

GO FOR IT.`
  },
  {
    title: "The Irishman",
    year: 2019,
    director: "Martin Scorsese",
    runtime: 209,
    score: 9.5,
    verdict: "Its 3.5 hours and it does not disappoint at all.",
    pull: "Its Long but its Good. (Thats what she said)",
    review: `"Three people can keep a secret only when two of them are dead."

Its a 3.5 hour movie but it does not disappoint at all. Martin Scorsese nailed it to the core.

What makes it different from his other gangster films is there is no fun in it. GoodFellas makes the life look exciting, this one shows you what is waiting at the end of it, and its just an old man sitting alone in a room nobody visits.

De Niro, Pacino and Pesci in one film and Pesci is the quietest of the three, which is the last thing you expect. That casting alone tells you what kind of movie it is.

Its Long but its Good (Thats what she said)`
  },
  {
    title: "Chhaava",
    year: 2025,
    director: "Laxman Utekar",
    runtime: 161,
    score: 8.5,
    verdict: "Fast paced in the first half, but the second half hits the mark.",
    pull: "It does its part as a tribute to the legend.",
    review: `A good biography, it did seemed fast paced in the first half but second half hits the mark.

Vicky Kaushal is doing the heavy lifting here again, man has made a habit of disappearing into whoever he is playing. The last act is where the film finally slows down and lets things land, and thats where it earns everything.

Its does its part as a tribute to the legend.`
  },
  {
    title: "The Usual Suspects",
    year: 1995,
    director: "Bryan Singer",
    runtime: 106,
    score: 9.5,
    verdict: "A CULT CLASSIC — watch it before somebody spoils it for you.",
    pull: "The greatest trick the devil ever pulled was convincing the world he didn't exist.",
    review: `"The greatest trick the devil ever pulled was convincing the world he didn't exist"

This movie is a CULT CLASSIC, if you have not been spoiled yet then do watch this. yes its good (it also got two oscars not that it defines it)

The whole film is basically one guy sitting in a room telling a story, and somehow that is more gripping than most action movies. You are being lied to for two hours straight and enjoying every second of it.

Watch it a second time and its a completely different film, you will catch things in the first ten minutes that you had no chance of noticing before.`
  },
  {
    title: "Hacksaw Ridge",
    year: 2016,
    director: "Mel Gibson",
    runtime: 139,
    score: 9.5,
    verdict: "One of the best work of Andrew Garfield, and one of the best war films.",
    pull: "In peace, sons bury their fathers. In war, fathers bury their sons.",
    review: `"In peace, sons bury their fathers. In war, fathers bury their sons"

A kind of a biography of Desmond Doss done well. This is one of the best work of Andrew Garfield, the emotion hits you, one of the best war films.

The first half is basically a normal drama and some people find it slow, but its doing important work, because by the time the battle starts you actually understand why this man refuses to touch a weapon.

And then the ridge itself is brutal, properly brutal. But the part that destroys you is him going back again and again for one more, when everyone else has already left. Knowing its a true story makes it worse.`
  },
  {
    title: "Sicario",
    year: 2015,
    director: "Denis Villeneuve",
    runtime: 121,
    score: 9.5,
    verdict: "The twist is predictable but the money is for that shocking ending.",
    pull: "Everything is shot like something bad is about to happen, and usually it is.",
    review: `This films truly depicts how us battles narco-terrorism. The twist is good but its kind of predictable but the money is for the shocking ending.

Deakins shooting this is unfair, everything is framed like something bad is about to happen and usually it is. That border crossing scene where nothing technically happens for ten minutes is more stressful than most full action films.

Benicio del Toro barely speaks and is still the scariest thing in the movie. And Emily Blunt is basically us, dropped into something she was never meant to understand and slowly realising nobody is going to explain it to her.

Also that score, the low thumping thing, it makes your chest feel weird. Go for it.`
  },
  {
    title: "Whiplash",
    year: 2014,
    director: "Damien Chazelle",
    runtime: 106,
    score: 9.5,
    verdict: "This is some good shit. It stays in your mind rent free.",
    pull: "The emotion, the passion, the feel is extraordinary.",
    review: `This is some good shit. The emotion, the passion, the feel is extraordinary.

JK Simmons is terrifying and the film is smart enough to never tell you if he was right or if he just ruined a kid. You walk out arguing about it with yourself, which is exactly what it wants.

Its a movie about drumming that is shot and cut like a thriller. Blood on the drum kit, sweat everywhere, and its all just a guy practicing in a room.

The last ten minutes are some of the best ever put on film, no exaggeration. It stays in your mind rent free.`
  },
  {
    title: "Dune: Part Two",
    year: 2024,
    director: "Denis Villeneuve",
    runtime: 166,
    score: 9.5,
    verdict: "Its not a Movie, Its an Experience.",
    pull: "padhna band kar aur jake ke dekh abhi.",
    review: `Its not a Movie, Its an Experience.

Villeneuve made the second part better than the first which almost never happens. The scale of this thing is stupid, the worm riding sequence had me sitting forward in my seat like an idiot.

Austin Butler as Feyd is genuinely disturbing and those black and white Giedi Prime scenes are the best looking thing in the film. Also Zimmer once again doing whatever he wants and getting away with it.

The best part is it does not treat Paul as a hero at the end, it shows you exactly what you were cheering for. That takes guts for a movie this expensive.

padhna band kar aur jake ke dekh abhi
Lisan Al Gaib`
  },
  {
    title: "GoodFellas",
    year: 1990,
    director: "Martin Scorsese",
    runtime: 146,
    score: 9.1,
    poster: "images/goodfellas.png",
    verdict: "A near perfect movie that explains the life of a gangster, start to finish.",
    pull: "The Slower It is the Better it Gets",
    review: `"As far back as I can remember, I always wanted to be a gangster, We always called each other Goodfellas"

This is what you call a no-bullshit gangster movie, I mean its literally a timeless masterpiece.

A near perfect movie that explains the life of a gangster, how he got into it, how it earns him respect and money, problems with women, how fucked up things get and how it ends. (Yup lots of hows)

When you'll watch this you will literally laugh at some of the Gen Z massy gangster movies, I mean its the difference of Reality and Fantasy.`
  }
];
