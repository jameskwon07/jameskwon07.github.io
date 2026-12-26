---
layout: post
title: "One World or Two Extremes? How My Simulated Societies Ended"
description: "I wanted simulated societies to spread apart, but they kept converging. Then, in a model of opinions, two endings stood out: one shared extreme, or a split."
date: 2026-12-26 12:00:00 +0900
image:
  path: /assets/images/one-world-or-two-extremes/one-world-or-two-extremes.png
  width: 1200
  height: 630
  alt: "Two simulated societies: in one, both camps end at the same extreme; in the other, they split to opposite extremes."
---

Cultivate yourself, put your family in order, govern the country well, and the world will be at peace.

It was something I often heard from my father. The saying is 수신제가치국평천하 (修身齊家治國平天下), a short form of a passage in [The Great Learning](https://classics.mit.edu/Confucius/learning.html). Is it really true?

I started with the family, and simulated what parents pass on to their children. The society kept converging to one number.

But I didn't want to see it converge. I wanted to see it spread apart into many different results. So I ran one simulation after another.

Along the way, in a simulation of opinions, two kinds of worlds stood out: one where everyone gathers at the same extreme, and one that splits into two opposite extremes. In both, people mostly met their own camp. What separated them was what they leaned away from: a fixed middle, or the other camp.

## Parents alone: every society ends at 13%

I split people into two kinds: people who stay out of trouble and do their part, and people who don't.

A child became the second kind with a chance of 10%, 22% or 35%, depending on whether none, one or both of the parents were that kind. These are example numbers I set, not measured values.

I started societies where 0%, 50% and 90% of people were the second kind. Within four generations, the share was about 13% in all of them.

![Line chart of the share of people who get into trouble or don't do their part. Societies starting at 0%, 50% and 90% all reach about 13% within four generations.](/assets/images/one-world-or-two-extremes/family-rules-converge-to-13-percent.png)

## Children who influence each other: same rules, 13% or 91%

Maybe the model was too simple because nobody interacted. So I let children who live within three homes of each other influence each other. Each society had 6,400 homes.

When the influence was weak, the share of people who don't do their part still came back to about 13%. When it was strong, almost everyone became that kind. In between, the starting point decided. At one such strength, societies that started at 40% came back to about 13% in 15 of 16 runs. With the same rules, societies that started at 42% went to about 91% in all 16.

![Line chart of the share of people who get into trouble or don't do their part. With identical rules, eight societies starting at 40% fall back to about 13%, and eight starting at 42% climb to about 91%.](/assets/images/one-world-or-two-extremes/same-rules-two-outcomes.png)

*The chart shows eight other runs from each starting point, with the same rules.*

## What else I tried to make the results spread apart

I tried these one at a time. Some of them needed a separate model.

| What I tried | What happened |
|---|---|
| Shocks that hit everyone at once | The society kept moving. When each society had its own history of shocks, the gap between societies kept growing only if the shocks never faded. |
| Advantage passed down in families | The gap between families kept growing only when all of it was inherited and people married only their equals. |
| Overreaction to the previous generation | When the reaction was strong enough, the society swung back and forth without settling. |
| New customs that keep arriving | The most popular custom kept changing, but the overall pattern stayed the same. |
| Walls: people don't learn from those who share too little with them | In [Axelrod's 1997 model of culture](https://doi.org/10.1177/0022002797041002001), which I ran again, the walls could freeze the society into many pieces. In my family model, with the settings I chose first, they pulled it together. |
| People who change the rules after seeing the results | Some versions settled. In others the rules piled up, froze, kept swinging, or split strict families from loose ones. |

Making a society keep moving was easy. Making it spread apart without end was hard.

## One world or two extremes: what made the difference

Then a thought came to me. Doesn't our society lean to the extremes in the end, and isn't it only a matter of time?

So I gave each person an opinion from 0 to 100. People met in pairs and moved closer to each other. But some meetings also made both people lean further out, toward an extreme.

In many versions nobody went to the extremes. When almost everyone did, there were two endings. To see what separates them, I compared two societies of 200 people. Each had two camps, and about 90% of meetings were inside a person's own camp. The only difference was the rule for leaning. I ran each one 90 times.

- **One world.** When two people on the same side of 50 meet, both lean further away from 50. In 82 of 90 runs, both camps ended at the same extreme. Which extreme it was changed from run to run. In the other 8, the camps split.
- **Two extremes.** When two people from the same camp meet, both lean further away from the average of the other camp. With about 90% of meetings inside the camps, the two camps ended, on average, near opposite extremes in all 90 runs.

Leaning away from the other camp was not enough by itself. When people met at random instead of mostly inside their own camp, the same rule brought everyone to the middle in all 90 runs.

![Two dot charts of opinions over 100 steps, one run of each society. Left, one world: camp A and camp B both end at 100. Right, two extremes: camp B ends near 100 and camp A near 0.](/assets/images/one-world-or-two-extremes/one-world-or-two-extremes.png)

*Each chart shows one run, for the first 100 steps. Every dot is a person, and gray is the start. The counts above are after 10,000 steps.*

I am not the first to see endings like these. In 2002, Deffuant and colleagues asked ["How can extremism prevail?"](https://www.jasss.org/5/4/1.html) with a different model of opinion dynamics, one that started with a small share of extremists. They found three endings: the middle, both extremes, and a single extreme.

I designed and ran these simulations with AI, except the culture model in the table, which is Axelrod's. The numbers in the rules are examples, not measurements of real people. The results show what happens inside my rules. They do not prove that the real world works this way.

## Which world is more dangerous?

So there was a world that gathers into one, and a world that splits into two extremes.

Then which one is more dangerous? That is what I came to want to see next.

*[Who I am and how these posts are made]({{ "/about/" | relative_url }})*

*Previous: [Why Was I Improving Someone Else's Simulation? A Change of Direction]({% post_url 2026-12-19-why-was-i-improving-someone-elses-simulation %})*
