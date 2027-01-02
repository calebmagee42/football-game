// Everything Gus and Deke can say around a game, sorted by what the line is about, so a new club only needs a play style ("look") to have a full set of them.
// Lines.pick never repeats one until every other line that fits has been used: what was said is kept in the statistics, newest last.
// {deg} the temperature. {t} the club, {o} the other one, {q} its passer, {r} its runner, {s} its star, {w} winner, {l} loser, {n} a number, {day} today or tonight, {now} this morning or this evening
const Lines=(()=>{
const B={
// ---- play styles: what to expect from a club
'Air raid':`They will throw it forty times if you let them.
{q} has the ball out before you finish blinking. That is the whole offense in one sentence.
The {t} see third and one and call a deep ball. They really do.
Spread the field, find the open man, do it again. The {t} make it look like a backyard.
You had better bring five cornerbacks, because the {t} are bringing five receivers.
They do not establish the run. They establish that you can't cover them.
Give {q} a clean pocket and you may as well start the band.
The {t} would throw it in a phone booth.
If you are still thinking about the last play, they have already thrown the next one.
Every man on that offense can score from anywhere. That wears a secondary out.
They score so fast that their own defense never gets a rest. That is the catch.
That defense gives up yards, so they keep everything in front of them and count on {q}.
Watch the {t} on second and long. Most teams get careful. They get greedy.
{q} sees the blitz coming and smiles. It means somebody is open.
I asked their coach how many runs he had planned. He asked me how many I needed.
They want this game to be a track meet, and they own the fastest shoes.
If the {t} get a lead, they don't sit on it. They go looking for another one.
The whole plan is to make you choose which receiver beats you.
Short, short, short, and then over your head. You know it is coming and it still works.
Hit {q} early, or you will be looking at his touchdown dance all {part}.
They play bend but don't break on defense, and then they let the scoreboard do the work.
A three and out does not scare the {t}. They will be right back to throwing.`,
'Defense first':`They bring pressure and play you man to man all day long.
On offense they run it, throw it short and let that defense win the game.
The {t} don't need thirty points. Most weeks they don't need twenty.
You get nothing easy against the {t}. Every yard comes with a bruise.
That front four gets home on its own, and then they blitz anyway. It is not fair.
Passers hear footsteps against the {t} even when nobody is there.
They want a game in the mud. First team to seventeen wins.
Third and long against the {t} is the worst place in football.
{q} is not asked to be a hero. He is asked not to give it away.
They will punt and smile about it, because they know what comes next.
Their cornerbacks line up in your face and stay there until the bus leaves.
The {t} treat a first down like somebody stole their wallet.
They lead by three and it feels like three touchdowns.
You have to get rid of the ball early against these men. Earlier than that.
Their defense scores field position. The offense just has to cash it in.
The {t} practice in pads on days other teams take pictures.
If you run on them, good for you. Nobody does it twice in a row.
The offense throws it short on purpose. Keep the clock moving, keep the other fellow on the bench.
I talked to their linebackers. They didn't say much. They just looked at me.
They disguise it well, but it is usually the same thing. They are coming after you.
Protect your passer first against the {t}. Everything else is a wish.
Hold them to field goals, they hold you to nothing. That is how the {t} like it.`,
'Balanced':`They do everything well, and you never know what is coming next.
There is not one weak spot on that roster to pick on.
The {t} take what you give them. Give them nothing and they will wait.
Load the box, they throw. Drop back, they run. It sounds easy until you have to stop it.
They are so deep that the second string would start for somebody.
You can't circle one man on the {t}. You run out of ink.
Nothing fancy, nothing sloppy. They beat you by being right more often than you are.
Ask me what the {t} do best and I will have to get back to you. That is a compliment.
Their drives are like a grocery list. They check off one thing at a time.
{q} throws to whoever is open and doesn't care whose name is on the shirt.
The {t} are fresh in the fourth quarter. That bench wins games nobody notices.
They win on the plays you forget by Monday.
Half run, half pass, and no tell. I have watched the film and I still guess wrong.
You have to beat the {t}. They are not going to help you do it.
Every week they look a little different, because every week they read you first.
It is a patient football team. Patience is hard to tackle.
Good on first down, good on third down, good on special teams. It gets annoying.
They will spend a quarter learning what you are up to, and then they use it.
{r} one play, {q} the next. You can't lean either way.
No panic in that huddle. Ahead or behind, it looks the same.
If there is a hole in the plan, I have not found it. And I get paid to look.
They make you defend the whole field, every down, with every man.`,
'Ground and pound':`Everybody in this building knows they are going to run it. Good luck stopping it.
Creep up to stop the run and they will fake it and go over the top.
The {t} hand it to {r}, and then they check if you are tired yet.
It is three yards, it is four yards, and then all at once it is sixty.
That line leans on you for three quarters. In the fourth one you fall over.
They don't trick you. They tell you where they are going and ask you to move.
Look at the size of that line. They had to widen the bus.
When the {t} get a lead, the clock becomes their twelfth man.
You want to beat them? Win first down. If it is second and three, it's over.
{r} runs like somebody is chasing his lunch.
Ten plays, eighty yards, seven minutes. That is a {t} drive, and it hurts to watch.
Put eight men up front and they say thank you, and {q} throws it behind you.
Every carry is a question. Do you still want to tackle him?
The {t} pass just enough to keep you honest and run enough to keep you sore.
They huddle slow, they line up big, and they hit you first.
If your linebackers miss one gap, {r} is waving at your safety.
I have seen teams know the play, call out the play, and still give up seven on it.
It is old time football. My knees hurt just looking at it.
You can't come back against a team that never gives you the ball.
Short yardage is where the {t} live. They have the furniture in there and everything.
They want you tired, and then they want you to be tired some more.
Tackle {r} low, tackle him together, and then do it twenty five more times.`,
// ---- the weather
indoor:`Roof over our heads, no wind, no rain. If the ball goes the wrong way {day}, somebody threw it there.
I left my coat in the car. Football indoors, Gus, it spoils you.
Seventy degrees in here, the same as last week and the same as next week.
Kickers love this place. Nothing moves the ball but their foot.
No wind, no weather and no excuses. That's what you get under a roof.
It is loud in here already. The noise goes up, hits the roof and comes right back down.
A fast track and still air. I expect some points.
You can forget the forecast in here. The only thing that falls is confetti.
The passers are smiling. The ball goes exactly where they send it under this roof.
Same light, same air, same footing for everybody. May the better team win.`,
indoor_bad:`It is nasty outside and we don't care one bit. We have a roof.
I watched people run in from the parking lot, soaked and shaking. In here it's seventy degrees.
You should see it out there, Gus. And then you should be glad we're in here.
Whatever is coming down outside, it stays outside. Perfect conditions on this field.
They built this roof for days like this one. Worth every penny.`,
windy:`Look at the flags. That wind has a mind of its own {day}.
Long kicks are going to be an adventure in this wind. Aim at the parking lot and hope.
It is blowing out there. Passers, keep it low and throw it hard.
Watch the ribbons on the goal posts. They will tell you more than the kicker can.
Whoever has the wind at his back in the fourth quarter has an extra player.
The wind took my notes, Gus. I'll have to do this one from memory.
I saw a warm up kick start outside the post and come back in. Strange things will happen.`,
cold:`Bright and bitter. It hurts to catch the ball on a day like this.
That sun is only for show. It is {deg} degrees down there.
You can see every man's breath at the line. That tells you enough.
A cold ball is a hard ball. Ask the receivers' fingers.
{deg} degrees. The linemen come out in short sleeves anyway, because linemen are like that.
Keep the legs moving, keep the hands warm. The bench heaters are the best seats in the house.
The ball doesn't fly as far when it's this cold. Kickers know it.`,
// ---- the place, and its crowd. site0 is the home of the first club, and so on; site4 is the league's own stadium
site0:`The furnace is lit behind the end zone, and these people are louder than the mill ever was.
You can smell the coal smoke in here. Embers fans say it helps the digestion.
They bang on the steel beams when it is third down. I still hear it on Tuesdays.
The Foundry is a hard place to visit. The seats are hard, the people are harder.`,
site1:`The Northmen built a longhouse at the end of their own field. They walk out of it like they own the winter.
Frosthall Dome keeps the snow out and the noise in. Visiting teams would take the snow.
Listen to those horns. Every Northmen fan brought one, and every one of them is out of tune.
You come to Frosthall, you hit somebody, you get hit. That's the tour.`,
site2:`The lighthouse lights up when the Tides score. Sailors hate it.
You can see the water from the top row here. You can see the gulls eyeing your lunch, too.
Breakwater Field, right on the harbor. Nobody stays dry and nobody complains.
Three decks of Tides fans and one foghorn. I don't know which one is louder.`,
site3:`That scoreboard hangs there like a planet. I keep waiting for it to grow rings.
The Observatory. Cowboy hats and telescopes, and somehow it works.
They turn that roof like a camera. I have seen it open ten times and I still stop talking.
Comets fans tell me you can hear this place from orbit. I believe about half of what they tell me.`,
site4:`Neutral ground, half the building in each color. I have never heard noise like it.
PFL Stadium belongs to nobody. In about three hours it belongs to somebody.
Two sets of fans and not one empty seat. Three decks, all the way around.`,
spun:`The ball stopped on the {t}, so they get the home locker room and the home shirts {day}.
A spin of the football made the {t} the home team. The {o} wear white and call the coin.
It pointed at the {t}. Home team, home bench, and the {o} are the visitors.`,
sunny_day:`Not a cloud to worry about. This is a day for throwing the football.
Sun is out, grass is dry, and I forgot my hat.
If you drop one {day}, don't look at the sky. There is nothing up there to blame.
Blue from one end to the other. I have waited all week for this.
Perfect footing. The fast men are going to look even faster.
It is the kind of day you skip work for. Good thing this is my work.
The only problem is the sun in your eyes on a high punt. Somebody will find out.
You could not draw up a nicer day for football.
Dry ball, dry field. Any fumble {day} belongs to the man who made it.
Sunshine and a full house. That is the good life, Gus.`,
sunny_eve:`Clear skies and a cool night. No excuses for anybody.
You can count every star up there. Let's find a few down here.
Lights on, sky clear. This is the picture on the ticket.
A perfect night. The ball is going to jump off the kicker's foot.
Dry grass under the lights. It doesn't get any faster than this.
Not a cloud, just the moon and seventy thousand of our closest friends.
There is a little chill in the air. Just enough to make the hits sound louder.
Nights like this, you can hear the pads from up here.
I would play in this. I would pull something, but I'd play.
Cool, dry and clear. The weather did its job. Now it's their turn.`,
cloudy:`Grey skies from wall to wall. Good football weather if you ask me.
It's all cloud up there, which means no sun in anybody's eyes. Receivers love it.
It looks like rain, it smells like rain, and it isn't raining. We'll take it.
Flat grey from here to the parking lot. The football doesn't mind.
The clouds are low and the lights are on. It feels like a big game.
Coaches love this. Cool, dry, and nothing to talk about but football.
That sky has been threatening since breakfast. So far it's all talk.
No shadows on the field. Every man out there can see the ball all the way in.
It is a sweater kind of day. I brought two.
Nothing pretty about that sky. Nothing wrong with it either.
Those clouds keep the heat off. The big men up front will thank them in the fourth.
Grey above, green below. Let's play.`,
rainy:`It is coming down out there, Gus. Hold on to the football.
Wet ball, wet hands, wet everything. Somebody is going to have a bad time.
The ball will be a bar of soap by the second quarter.
I saw the equipment men carrying out towels by the armful.
You cut on this grass and your feet keep going without you.
Rain is a runner's friend. He knows where he's going and the defender has to guess.
Every center in the building is thinking about the snap right now.
Quarterbacks say rain doesn't bother them. Then they wipe their hands nine times.
Short passes and long runs. That is how I'd play it in this.
Look at those puddles by the bench. There will be some fine pictures {day}.
Two hands on it, all {part}. That's what I'd be yelling.
I like it. Rain tells you who wants to be here.
The defense can slip too, you know. One bad step in this and it's six points.
The tarp came off ten minutes ago and I think the field misses it already.`,
foggy:`I can barely see the far goal posts. The deep ball could be an adventure.
There is a game down there somewhere, Gus. I'm nearly sure of it.
Throw it high in this and it just disappears for a second.
The safeties can't see the backfield and the coaches can't see the safeties.
It rolled in an hour ago and it has made itself at home.
If I call the wrong number {day}, I am blaming the fog.
Receivers are going to have to trust it. The ball comes out of nowhere.
You could hide an extra man out there and nobody would know until the film.
This is a day for the run. You can find a man you can touch.
I waved at the other booth and nobody waved back. Could be the fog.
Spooky out there. I half expect a ghost to line up at tight end.
Punt returners, good luck. You'll hear it before you see it.`,
snowy:`Snow on the field! This is how I grew up playing.
White lines on white grass. The officials are going to earn it {day}.
I see bare arms on those linemen. They want you to see them too.
The ball gets hard as a rock in this. Catching it stings.
Everybody slows down half a step. The man who keeps his feet wins.
They've got shovels on the sideline. I have always wanted to see that.
You can see every man's breath. They look like a row of steam engines.
Bundle up, keep two hands on the ball, and run straight ahead. That's snow football.
Kickers hate this. Everybody else turns eight years old.
There will be footprints on that field by the first whistle and nothing but mud by the last.
Snow makes a hit quieter, but it doesn't make it softer.
Somebody is going to slide into the end zone and remember it all his life.
The heater in this booth works, by the way. I am very happy up here.`,
// ---- who wins this kind of matchup: {a} is the first style, {b} the second
'Air raid|Defense first':`Best offense against best defense. This is the one you pay for.
Something has to give. {a} score on everybody and {b} stop everybody.
It comes down to time. Give {qa} three seconds and he wins. Give him two and {b} do.
Man coverage against all those receivers. One slip and it's six points.
If {b} make this a brawl, they win it. If it's a track meet, it goes to {a}.
{a} want forty points. {b} want to send them home with ten. Somebody is going to be upset.
{b} are going to blitz him. {qa} eats blitzes. Let's see who blinks.
Keep an eye on the left tackle for {a}. He has the hardest job in the building.
The quiet question is the other side. Can {b} score on a soft defense? They had better.
First one to play the other fellow's game loses.`,
'Air raid|Balanced':`{a} do one thing better than anybody. {b} do everything well. I love this matchup.
{b} have the corners to cover. Nobody has the corners to cover for sixty minutes.
Make {a} drive the whole field. {b} are the one team patient enough to do it.
{a} will take the risks. {b} will wait for one to go wrong.
Can {b} get off the field on third down? If not, it's a long {part}.
{b} can run it and keep {qa} watching. That might be their best defense.
{a} start fast. {b} finish strong. The middle two quarters decide it.
Two good offenses. The defense that gets one stop in the fourth wins it.
If {a} get up by two scores, {b} have to throw more than they want to.
{b} don't beat themselves. {a} sometimes do. That's your game.`,
'Air raid|Ground and pound':`One team wants to throw it every down and the other forgot how. This is going to be fun.
{b} will eat the clock and {a} will eat the yards. Check who is still hungry in the fourth.
The best way to stop {qa} is to hand it to {rb} and let {qa} sit there.
{a} score in one minute. {b} take eight. It's the tortoise and the hare, with shoulder pads.
Two touchdowns behind is no place for {b} to be. They have to start well.
That {a} defense gives ground, and {b} take ground for a living. Uh oh.
Possessions. Count them. {b} want six a side and {a} want twelve.
One fumble by {b} or one interception by {a}, and it flips.
Speed against muscle. I've been waiting for this one.
If {rb} gets going, {a} won't see the ball until supper.`,
'Defense first|Ground and pound':`Tape up, everybody. This is going to be loud.
{b} run it. {a} stop it. Somebody's Monday is ruined.
Three yards at a time, and every one of them argued about.
Don't get up for a sandwich. The first score could be the last one.
{rb} against that front. That's the whole game, right there in the middle.
Somebody will have to throw a pass eventually. I wonder who blinks.
Field position, punts, one big play. My kind of football.
If {b} can't run, they can't win. And {a} know it.
Look for the fake. {a} are so eager up front that {b} can go over the top.
The trainers are going to be the busiest men in the building.`,
'Balanced|Defense first':`{a} have the answers. {b} change the questions.
Nobody is scoring forty here. Every third down is going to matter.
{b} bring the heat and {a} stay cool. We'll see how long.
{a} can run or throw at that pressure. Both of them have to work.
Turnovers decide it. {a} don't give many and {b} take plenty.
The screen pass could be big. {b} come so hard that there is room behind them.
{a} are deeper. If it's close late, those fresh legs matter.
It's going to be a chess match, with a lot more bruising.
One special teams play could swing this. Keep an eye on the kicks.
Whoever gets to twenty wins. I'd put my lunch on it.`,
'Balanced|Ground and pound':`{b} have one great plan. {a} have six good ones.
Can {a} stand up to that line all {part}? They rotate men in, so maybe.
If {a} stop the run with seven men, {b} are in trouble. If they need eight, {a} are.
Watch the fourth quarter. {b} wear people out and {a} don't wear out.
{a} want it to change every series. {b} want every series to be the same.
{rb} will get his yards. The trick is to make them come four at a time.
This will be over quickly. Two teams that run it means the clock never stops.
{b} set the tone, {a} make the adjustment. Who's still standing after that?
The safety for {a} has to guess run or pass all {part}. He had better guess right.
Red zone defense, Gus. {b} get there. {a} have to hold them to three.`,
same:`They look at each other and see a mirror. The one who does it better wins.
Same idea on both sides. No secrets {day}.
These two practice against this every day. Now it counts.
When the plans match, it comes down to the men.
Whoever gets pulled out of his own game first is in trouble.`,
even:`I look at these two lineups and I can't find much between them.
On paper it's a coin flip. Good thing we brought a coin.
I've changed my mind four times since breakfast. I'm not picking.
Play this ten times and it's five and five.
One bounce of the ball. That's the distance between these two.`,
offedge:`I do not know how the {o} slow down that {t} offense.
On paper the {t} offense has the edge. The {o} had better not play it on paper.
The {t} should move the ball. The {o} have to make it stop at the twenty.
If the {o} can't get pressure, the {t} could have a very good {part}.
The {o} defense will need help from its own offense. Long drives, please.`,
defedge:`It could be a long day for the {t} against that {o} defense.
The {t} have to find points somewhere, because the {o} don't hand them out.
I'd take the {o} defense against anybody, and I'd surely take it {day}.
The {t} should try something early. Lining up and trading punches won't do it.
If I'm the {t}, I take every field goal they give me.`,
// ---- the star across from them
star_QB:`You do not stop {s}. You hope the {o} offense can keep up with him.
The {o} can do everything right, and {s} can still beat them by an inch.
If {s} has time to set his feet, the {o} are in trouble.
I'd drop eight men on {s}. And I'd still be nervous.
The {o} have to make {s} move. He's only mortal when he's moving.`,
star_DE:`The {o} had better know where {s} is on every single snap.
You put two men on {s}, and then you pray for the other three.
{s} doesn't need a sack to ruin a drive. He just needs you thinking about him.
I would run it right at {s}. I wouldn't enjoy it, but I'd do it.
There is a tackle on the {o} who hasn't slept well this week. {s} is the reason.`,
star_CB:`Throw at {s} and you will regret it. That takes away half the field.
The {o} have to decide if they even look at {s}'s side. I wouldn't.
{s} will give you five yards to make you brave. Don't fall for it.
Somebody on the {o} is going to be very lonely {day}. {s} is covering him.
One bad throw toward {s} and the band plays for the other team.`,
star_RB:`{s} breaks tackles other men do not even get a hand on. The {o} need eleven men to the ball.
The first man never brings {s} down. The {o} had better send the second one early.
If {s} gets to the corner, start the band.
The {o} can't arm tackle {s}. Wrap him up and wait for your friends.
Feed {s}. If I'm coaching, that's the whole speech.`,
star_any:`Keep an eye on {s}. Big games have a way of finding him.
{s} is the one man the {o} don't have an answer for.`,
// ---- bits of hosting
hello:`{Hi} from {home}! {wk}I'm Gus Hollis, here with Deke Marlow.
{Hi}, everybody! {wk}I'm Gus Hollis, Deke Marlow is next to me, and this is {home}.
This is PFL football! {wk}{Hi} from {home}. Gus Hollis and Deke Marlow with you.
{Hi} and welcome to {home}! {wk}Gus Hollis here, with my good friend Deke Marlow.`,
rec:`It's the {t}, {ra}, against the {o}, {rb}.
The {t} come in at {ra}. Across the field, the {o} are {rb}.
We have the {o}, {rb}, taking on the {t}, {ra}.
{t} against {o}. That's {ra} against {rb}.`,
rec0:`It's the {t} against the {o}, and both start the season at 0 and 0.
{t} against {o}. Nobody has a win or a loss to their name yet.`,
ask:`What do you expect from the {t}, Deke?
Tell us about the {t}, Deke.
Let's talk about the {t}. What should we look for?
Deke, what are the {t} bringing {day}?
How do the {t} win this one?
You watched the {t} practice this week, Deke. What did you see?
What makes the {t} hard to play against?
What is the plan for the {t}?`,
ask2:`And the {t}?
What about the {t} on the other side?
And how do the {t} answer that?
Now the {t}. What do you see?
Across the field we have the {t}.
And if you're coaching the {t}?
Fair enough. And the {t}?`,
meet:`Let's meet the men to watch in this one.
These are the players who can decide it. Let's meet them.
Here are the names you'll hear a lot {day}.
Time to introduce the stars of the show.
Every game turns on a few men. Here are ours.
Grab your program. These are the ones to circle.
Let's take a closer look at who can win it.`,
toss:`The captains are at midfield. Let's go down for the coin toss!
Here come the captains. Let's see who gets the ball.
The referee has the coin out. Down to the field we go!
Enough talk. Let's flip the coin!
Helmets off, hands shaken. It's time for the toss.
They're waiting for us at midfield. Coin toss time!`,
first:`These two have never met. {Day} somebody takes the first one.
A brand new matchup. No history, no grudges. Give it an hour.
First time these clubs line up across from each other. I like that.
There's no old film on this one. Everybody is guessing a little.`,
// ---- the season so far
opener:`Week one! Everybody is undefeated and everybody is sure this is the year.
No records, no excuses. It all starts {day}.
You can't win a championship in week one, but you can surely make it harder.
Six games. That's all you get. There is no time to warm up.
New season, clean grass, clean uniforms. One of those won't last.
They've been hitting their own teammates for a month. They're ready for somebody else.`,
decider:`Here it is. Whoever wins this one plays for the championship.
Win and you're in the title game. It is that simple, and it is that hard.
It is as good as a playoff game, Gus. The winner goes to the championship.
One team leaves here with a ticket to the title game. The other one has to hope.
Both sides know it. Sixty minutes from the championship game.`,
clinch:`The {t} are in the championship with a win. That's all they need.
Win {day} and the {t} can start packing for the title game.
One more win puts the {t} in the championship. You can see it on their faces.
The {t} control it. Beat the {o} and they play for the trophy.
The {t} don't need any help {day}. They only need a win.`,
brink:`The {t} are on the edge. Lose {day} and the season is over.
No more tomorrows for the {t}. It's win or go home.
Backs to the wall for the {t}. A loss knocks them out of the title race.
If the {t} have anything left, it has to be {day}. A loss ends it.
I looked in that {t} locker room. Nobody was talking. They know a loss finishes them.
The math is simple for the {t}. Win, or watch the championship on television.`,
bothbrink:`The loser is done. Out of the race, both of them know it, and only one can survive.
Two teams on the edge of the same cliff. One of them goes over {day}.
An elimination game, Gus. Lose it and the season is finished.`,
winbrink:`The {t} can lock up a title spot. The {o} are out if they lose. Everything is on the table.
One side can clinch, the other one can be knocked out. You won't see two hungrier teams.
For the {t} it's a ticket to the championship. For the {o} it's survival.`,
out:`The {t} are out of the title race, but they would love to spoil it for the {o}.
Nothing left to win for the {t} but pride. Careful. Teams like that swing hard.
The {t} can't reach the championship anymore. They can still ruin somebody's year.
There's no trophy for the {t}. There are jobs to win, though, and men who want to show something.
An eliminated team plays loose. I'd be nervous if I were the {o}.
The {t} have been knocked out. Nobody told them to lie down, and I don't think they will.`,
bothout:`Neither team can make the title game. This one is for pride, and pride hits hard.
Both of these teams are out of it. Somebody still wants to end the year smiling.
No trophy at the end of this one. Just men who love to play.`,
in:`The {t} have their championship spot. The question is whether they risk anybody {day}.
The {t} already have a ticket to the title game. They say they're playing to win anyway.
The {t} are through. Now it's about staying sharp, and staying healthy.`,
preview:`Both of these teams are already in the championship. You're watching the preview!
They play here, and then they play for the trophy. Who shows his cards {day}?
Two teams that know they'll see each other again in the title game. Don't give away the secrets.`,
finale:`It's the last week of the season. After {day}, two teams play on and two go home.
Six weeks go by fast. This is the last one that counts toward the table.
Last call in the regular season. Check the points column, because it could come to that.`,
late:`We're into the back half now. Every loss costs twice as much.
This is where the table starts to sort itself out.
The math isn't scary yet. Lose this one and it will be.`,
level:`These two are level in the table. They won't be by the end of {day}.
Same record, same dream. The winner moves ahead.
Dead even in the standings. If they finish that way, this game is the tiebreaker.`,
top:`First place is on the line here, and everybody in the building can count.
The two best records in the league, on the same field. Yes please.
Top of the table against the team right behind it. This is a big one.`,
// ---- meetings this season
meet0:`This is their first meeting of the season.
First of two between these clubs this year. They'll remember everything that happens.
They haven't seen each other yet this season. Time to fix that.`,
revenge:`The {w} beat the {l} earlier this season, {n}. The {l} have not forgotten.
Last time it was {n} for the {w}. I hear the {l} had that score on the wall all week.
The {l} owe the {w} one. It was {n} when they met before.
The {w} took the first one, {n}. Win again and that's a season sweep.
It went {n} to the {w} last time. The {l} say they've fixed it. We'll find out.`,
rout:`The {w} ran them out of the building last time, {n}. The {l} want that one back badly.
It was {n} last time, and it wasn't that close. The {l} have some pride to win back.
The {l} didn't even watch the film of the last one. They lost to the {w}, {n}, and burned it.`,
nail:`The last one came down to the end. The {w} got out with it, {n}.
{n} last time, {w}. One bounce goes the other way and we're telling a different story.
They needed every second last time. The {w} won it {n}. More of that, please.`,
mettie:`They tied {n} when they met earlier. Nobody was happy, and they've waited weeks to settle it.
It was {n} all last time. You don't forget a tie. You go back and finish it.`,
// ---- form
unbeaten:`The {t} have not lost yet. {n} up, {n} down. Everybody else is hunting them.
{n} and 0 for the {t}. At some point you stop calling it luck.
Nobody has figured out the {t}. {n} teams have tried.`,
winless:`The {t} are still looking for that first win. Desperate teams are dangerous teams.
0 and {n} for the {t}. They're better than that, but the table doesn't care.
It has been a hard start for the {t}. One win changes the whole building.`,
hot:`The {t} have won {n} straight. Nobody wants to play them right now.
{n} in a row for the {t}. You can see it in how they walk.
The {t} are rolling. {n} straight wins, and the bus rides home are getting loud.`,
cold:`The {t} have dropped {n} straight. They need something good to happen, and early.
{n} losses in a row for the {t}. Somebody in that huddle has to stop it.
It's been a rough stretch for the {t}. {n} straight losses will test anybody.`,
bounce:`The {t} took a beating last week, {n}. I want to see how they get off the floor.
{n} last week for the {t}. Good teams have short memories.
Nobody on the {t} enjoyed the film this week. They lost {n}.`,
flying:`The {t} put up a {n} win last week. It's hard to follow that.
Last week the {t} won {n}. They didn't just win it, they signed it.`,
bestoff:`Nobody has scored more than the {t}. {n} points a game.
The {t} average {n} a game, and that's the best in the league.`,
bestdef:`The {t} give up {n} points a game. Nobody in the league gives up less.
The best defense in the league by points is wearing {t} colors. {n} a game.`,
lead_paY:`{s} leads the league in passing with {n} yards. He could pad that {day}.
Nobody has thrown for more yards than {s}. He's at {n} on the season.
{n} passing yards already for {s}. That's tops in the league, and it's an MVP kind of number.`,
lead_ruY:`{s} leads the league with {n} rushing yards. The {o} know it, too.
{n} yards on the ground for {s}. Nobody has more.
The rushing leader is here {day}. {s} has {n} yards and fresh legs.`,
lead_reY:`{s} leads the league in receiving with {n} yards. Cover him with your best man, and then cover him again.
Nobody has more receiving yards than {s}. {n} and counting.`,
lead_sk:`{s} has {n} sacks, most in the league. Ask any quarterback, he'll tell you.
The sack leader plays {day}. {s} has {n} of them, and he wants more.`,
lead_pick:`{s} leads the league with {n} interceptions. Be careful where you throw it.
{n} interceptions for {s}, the most of anybody. He reads passers like a menu.`,
mvprace:`There is an MVP race going on, too. {s} is right in the middle of it.
If they voted for MVP right now, {s} would get plenty. A big game {day} would help.`,
// ---- the championship
title_hello:`This is the one! Welcome to the PFL Championship!
Six weeks of football come down to this. It's the PFL Championship!
Two teams are left and there is one trophy. Welcome to the PFL Championship!
Good evening, everybody, and welcome to the biggest night of the year. The PFL Championship!`,
title_big:`I've done a lot of games, Gus. My hands are still shaking. This is the big one.
There's no next week. Nobody saves anything {day}.
Men play their whole lives and never walk out of that tunnel on a night like this.
You can win every game you ever play, and people will still ask you about this one.
Somebody is going to make a play {day} that they'll show for fifty years.
Nobody remembers who came second. That's cruel, and it's why it matters.
Look at the sidelines. Nobody is joking. Nobody is even talking.
Every block, every step, every whistle counts double. That's what a championship feels like.
Mothers, brothers, high school coaches. Everybody who ever believed in these men is watching.
Sixty minutes, and then one of these teams gets to be called champions forever.`,
title_cup:`The trophy is in the building. I walked past it and I didn't dare breathe on it.
That golden ball is sitting on its rings downstairs. Every man on both teams walked by it on the way in.
They keep the trophy under a sheet until the end. Everybody knows exactly where it is.
One hundred and six men want to lift that trophy. Only fifty three of them will.`,
title_nerves:`Watch the first drive. Nerves make good players do strange things.
The team that settles down first has a big edge. Your heart is going like a drum out there.
In a game like this, the simple things win it. Block, tackle, hold the ball.
Big stars have to be big stars {day}. This is how you get remembered.`,
title_toss:`It all starts with a coin. Captains, this one is for the championship!
Listen to that crowd. It's time. Let's toss the coin for the PFL Championship!
Both captains are out there, and I don't think either of them has blinked. Championship coin toss!`,
title_half:`Thirty minutes from a championship. What do you even say in that locker room?
Half of the biggest game of their lives is gone. The other half decides everything.
The trophy is being polished right now. Nobody knows which side it's going to.
I'd tell them to breathe. And then I'd tell them there's no next week.`,
title_close:`What a championship! It took everything they had, and not one second less.
People are going to tell their grandchildren they saw this one. What a finish to the season!
One score! One score between forever and next year. I feel for the {l}, Gus.
I can't feel my voice. That's how you win a championship!`,
title_rout:`They saved their best for the biggest stage. The {w} left no doubt at all.
Championships aren't supposed to look that easy. The {w} were perfect when it counted.
The {l} ran into a team that wasn't going to be stopped {day}. That's how champions look.`,
title_won:`They got it done. The {w} are the champions of the PFL, and nobody can take it away.
Six weeks and one more game. The {w} were the last team standing.
The {w} earned this one on every down. Your PFL champions!`,
title_bye:`What a season. Thank you for spending it with us.
That's the end of a great season. It went by in a blink.
We'll do it all again next season. {Day}, it belongs to the {w}.`,
// ---- halftime
half_even:`You could not ask for a closer game.
Nobody has an inch on anybody. I like it.
Even at the half. Whoever adjusts better in there wins this.
Two teams, one score, and no clue who takes it. Perfect.`,
half_close:`The {l} are still very much in this one.
One good drive changes everything here.
The {w} have the lead, but I wouldn't get comfortable.
It's a one score kind of game. Every possession counts now.
If I'm the {l}, I feel all right. They've hung around.`,
half_gap:`The {l} need points on that first drive, and they need them badly.
The {w} have been the better team. The {l} aren't dead yet, though.
Time for the {l} to open up the book. What they're doing isn't enough.`,
half_rout:`The {w} are running away with it.
I hope the {l} have a good speech ready. They need it.
It's been all {w}. The {l} have to win this half just to make it respectable.
Somebody check on the {l}. That was a hard thirty minutes.`,
half_nil:`All those drives and hardly a point to show for them. The defenses are having a party.
Points are like gold out there. The next touchdown might win it.`,
half_wild:`Nobody can stop anybody! Get the scoreboard man a chair.
I've run out of room on my score sheet. What a first half!`,
half_in:`If it ended right now, the {t} would be in the championship.
As it stands, the {t} are going to the title game. Thirty minutes to hold on to it.`,
half_out:`If it ended right now, the {t} would be out of the title race. Thirty minutes to save the season.
The {t} are thirty minutes from being eliminated. They have to come out swinging.`,
half_stars:`Here's who stood out.
A few men have been busy. Take a look.
Let's see who did the damage.
These are the names of the half.`,
reel:`And here are the plays that got us here.
Let's go back and look at the big ones.
Roll the film! These are the best of the half.
If you were getting a hot dog, here's what you missed.`,
reel1:`And here is the play of the half.
One play stood out. Roll it!
Here's the one everybody is talking about.`,
// ---- after the final whistle
post_tie:`Nobody goes home happy, but what a fight that was.
All that running and hitting, and they're exactly where they started.
A tie tastes like cold coffee. But both of them earned half of it.`,
post_ot:`Extra football and worth every second. Somebody had to blink, and it was the {l}.
They needed more than sixty minutes to sort that out. What a game!
My heart can't take many more like that. The {w} win it in overtime!`,
post_back:`They were down by {n}! The {w} never stopped believing it.
{n} points behind, and look at them now. What a comeback by the {w}!
You could have gone home when the {w} were {n} down. I hope you didn't.`,
post_nil:`A shutout! Not one point. That {w} defense can sleep well {day}.
Zero. The {l} had the whole {part} and came away with nothing. That's a statement.`,
post_close:`It went right down to the end. That's why we love this game.
One score. One play here or there, and we're talking about the {l}.
The {w} got out of here with it, and I think they know how close that was.
That's how you lose sleep, Gus. The {l} will see that one in their dreams.
Nobody left early, and nobody should have.
Games like that age a coach ten years.`,
post_mid:`The {w} were a little better at almost everything.
The {l} hung around, but the {w} always had an answer.
Good solid win. The {w} did their jobs, and the {l} ran out of chances.
It was there for the {l} in the second half, and they didn't take it.
I thought the {w} were in control the whole way.`,
post_rout:`They were the better team from the first whistle.
That was over early. The {w} did whatever they wanted.
The {l} will want to burn the film and bury the ashes.
I ran out of nice things to say about the {l} in the third quarter.
Everything worked for the {w}. Some days it just does.`,
post_wild:`My pencil is worn down to the eraser. Points everywhere!
Neither defense wants to talk about this one. I loved it.
First team to get a stop wins, we said. It took a while.`,
post_mud:`Nothing came easy. That one was won in the trenches.
If you like punts and bruises, you got your money's worth.
Old fashioned football. The {w} took the one chance that was there.`,
did_pass:`{n} yards through the air for the {w}. The {l} never found an answer for it.
The {w} threw for {n} yards. You can't cover that forever.
When a team throws for {n}, you shake hands and you go home.`,
did_run:`{n} yards on the ground. The {w} moved that line of scrimmage all {part}.
The {w} ran for {n}. When you can do that, you get to decide when it's over.
{n} rushing yards. The {l} are going to feel that one on Wednesday.`,
did_take:`{n} takeaways. You hand the ball over that often, and you don't win.
The {w} took the ball away {n} times. There's your story.
Turnovers, Gus. {n} of them by the {l}. I could stop right there.`,
did_sack:`{n} sacks! That quarterback is going to need help getting out of his chair.
The {w} got home {n} times. Nobody throws well from his back.`,
did_stop:`The {w} gave up {n} points. You'll win plenty of games that way.
{n} points is all the {l} could find. Tip your cap to that defense.`,
won_Air:`The {w} came to throw it, and that's how they won it.
{q} and those receivers are a handful. Ask the {l}.
You know what the {w} are going to do, and it still beats you.`,
won_Defense:`That's how the {w} draw it up. Play defense, keep your head, go home happy.
The {w} squeezed it until nothing was left. That's their way.
Not always pretty, always hard. That's a {w} win.`,
won_Balanced:`A little of everything from the {w}. You can't take it all away.
Typical {w}. No big speech, no big mistake, one more win.
The {w} waited for the chances and took them. That's what they do.`,
won_Ground:`The {w} leaned on them until they fell over. Simple as that.
Everybody knew what was coming from the {w}, and it came anyway.
The {w} played it their way, one hard yard at a time.`,
ball:`Give the game ball to {s}.
My man of the match is {s}.
I can't look past {s}.
{s} gets my vote {day}.
You want to know who won it? {s}.
Somebody save that ball for {s}.`,
// ---- what it means, after the week is played
new_in:`And that puts the {t} in the championship game!
Start the buses! The {t} are going to play for the title.
It's official. The {t} have a spot in the championship.`,
new_out:`That's the end of the road for the {t}. They're out of the title race.
And with that, the {t} are eliminated. It's a quiet locker room.
The {t} can't get there now. Their title hopes end here.`,
alive:`The {t} are still alive! They had to have it, and they got it.
Season on the line, and the {t} came through. They live to fight next week.`,
spoil:`The {t} had nothing to play for, and they ruined the {l}'s {part} anyway.
Spoilers! The {t} are out of it, and they just made somebody's life miserable.`,
firstwin:`The {t} finally have one in the win column. Look at those smiles!
There's the first win for the {t}. It has been a long time coming.`,
firstloss:`And the {t} are not perfect anymore. Somebody finally got them.
There goes the unbeaten season. The {t} know how the other half lives now.`,
split:`The {w} get their revenge, and the season series ends up even.
One win each between these two now. I'd watch a third one.`,
sweep:`That's a season sweep. The {w} beat the {l} both times.
Twice they met, and twice it went to the {w}. That's no accident.`,
bye:`For Deke Marlow, I'm Gus Hollis. {Bye} from {home}!
From all of us at {home}, {bye}! I'm Gus Hollis with Deke Marlow.
That's all from {home}. He's Deke Marlow, I'm Gus Hollis. {Bye}!
Thanks for watching, everybody. For Deke Marlow, this is Gus Hollis saying {bye}!`
};
for(const k in B)B[k]=B[k].split('\n');
const id=s=>{let h=5381;for(let i=0;i<s.length;i++)h=h*33+s.charCodeAt(i)>>>0;return h.toString(36)};
// one line from these groups: an unused one, or else the one that was used longest ago
function pick(mem,keys,v={},rnd=Math.random){const L=[].concat(keys).flatMap(k=>B[k]||[]).filter(s=>!/\{(\w+)\}/.test(s)||[...s.matchAll(/\{(\w+)\}/g)].every(m=>v[m[1]]!==undefined&&v[m[1]]!==''));if(!L.length)return'';
  const fresh=L.filter(s=>!mem.includes(id(s))),s=fresh.length?fresh[rnd()*fresh.length|0]:L.reduce((a,b)=>mem.indexOf(id(a))<mem.indexOf(id(b))?a:b),h=id(s),i=mem.indexOf(h);if(i>=0)mem.splice(i,1);mem.push(h);if(mem.length>900)mem.shift();
  const out=s.replace(/\{(\w+)\}/g,(_,k)=>v[k]);return out[0].toUpperCase()+out.slice(1).replace(/([.!?] )([a-z])/g,(_,a,b)=>a+b.toUpperCase())}
return{B,pick,id}})();
if(typeof module!=='undefined')module.exports=Lines;
