---
layout: post
title: "One World or Two Extremes? How My Simulated Societies Ended"
description: "I wanted simulated societies to spread apart, but they kept converging. Then, in a model of opinions, two endings stood out: one shared extreme, or polarization into two extremes."
date: 2026-12-26 12:00:00 +0900
last_modified_at: 2026-12-27 13:13:00 +0900
image:
  path: /assets/images/one-world-or-two-extremes/one-world-or-two-extremes.png
  width: 1200
  height: 630
  alt: "Two simulated societies: in one, both camps end at the same extreme; in the other, they split to opposite extremes."
---

Cultivate yourself, put your family in order, govern the country well, and the world will be at peace.

It was something I often heard from my father. The saying is 수신제가치국평천하 (修身齊家治國平天下), a short form of a passage in [The Great Learning](https://classics.mit.edu/Confucius/learning.html). Is it really true?

I started with the family, and simulated what parents pass on to their children. The society kept converging to one number.

The world is complex. So I thought that in a simulation, too, uncertainty would keep growing, like the butterfly effect. But with simple rules, it converged easily. Did it converge because the rules were simple? Would the uncertainty grow if I made them more complex?

So I hoped it would go in the direction where uncertainty grows. I didn't want to see it converge. I wanted to see it spread apart into many different results. So I ran one simulation after another.

Along the way, in a simulation of opinions, two kinds of worlds stood out: one where everyone gathers at the same extreme, and one that splits into two opposite extremes.

## Parents alone: every society ends at 13%

I split people into two kinds: people who stay out of trouble and do their part, and people who don't.

A child became the second kind with a chance of 10%, 22% or 35%, depending on whether none, one or both of the parents were that kind. These are example numbers I set, not measured values.

I started societies where 0%, 50% and 90% of people were the second kind. Within four generations, the share was about 13% in all of them.

![Line chart of the share of people who get into trouble or don't do their part. Societies starting at 0%, 50% and 90% all reach about 13% within four generations.](/assets/images/one-world-or-two-extremes/family-rules-converge-to-13-percent.png)

## Children who influence each other: same rules, 13% or 91%

Maybe the model was too simple because nobody interacted. So I let children who live near each other influence each other.

When the influence was weak, the share of people who don't do their part still came back to about 13%. When it was strong, almost everyone became that kind. In between, the starting point decided. At one such strength, societies that started at 40% came back to about 13% in 15 of 16 runs. With the same rules, societies that started at 42% went to about 91% in all 16.

![Line chart of the share of people who get into trouble or don't do their part. With identical rules, 15 of 16 societies starting at 40% fall back to about 13% and one climbs to about 91%. All 16 starting at 42% climb to about 91%.](/assets/images/one-world-or-two-extremes/same-rules-two-outcomes.png)

Now there were two outcomes, 13% and 91%, but the starting point almost always decided between them. I wanted the result to be uncertain.

## What else I tried to make the results spread apart

So I tried more, one at a time: shocks that hit everyone at once, advantage passed down in families, overreaction to the previous generation, new customs that keep arriving, walls between people who share too little, and people who change the rules after seeing the results. Some of them needed a separate model. One was [Axelrod's 1997 model of culture](https://doi.org/10.1177/0022002797041002001), which I ran again.

Making a society keep moving was easy. Making it spread apart without end was hard.

## One world or two extremes: what made the difference

Then a thought came to me. Doesn't our society lean to the extremes in the end, and isn't it only a matter of time?

So I gave each person an opinion from 0 to 100. People met in pairs and moved closer to each other. But some meetings also made both people lean further out, toward an extreme.

In many versions nobody went to the extremes. When almost everyone did, there were two endings. To see what separates them, I compared two societies of 200 people. Each had two camps, and about 90% of meetings were inside a person's own camp. The only difference was the rule for leaning. I ran each one 90 times.

- **One world.** When two people on the same side of 50 meet, both lean further away from 50. In 82 of 90 runs, both camps ended at the same extreme. Which extreme it was changed from run to run. In the other 8, the camps split.
- **Two extremes.** When two people from the same camp meet, both lean further away from the average of the other camp. In all 90 runs, the two camps ended, on average, near opposite extremes. A split into two opposite extremes like this is often called polarization.

![Two dot charts of opinions over 100 steps, one run of each society. Left, one world: camp A and camp B both end at 100. Right, two extremes: camp B ends near 100 and camp A near 0.](/assets/images/one-world-or-two-extremes/one-world-or-two-extremes.png)

*Each chart shows one run, for the first 100 steps. Every dot is a person, and gray is the start. On the right, the rows of dots at 80 and 20 are people who have just met someone from the other camp. The counts in the text are after 10,000 steps.*

Leaning away from the other camp was not enough by itself. When people met at random instead of mostly inside their own camp, the same rule brought everyone to the middle in all 90 runs.

How can that be? Why? Is it because the rules are simple? Is this just what randomness does? It made me think that I need to study more, about simulation and about human relationships.

I am not the first to see endings like these. In 2002, Deffuant and colleagues asked ["How can extremism prevail?"](https://www.jasss.org/5/4/1.html) with a different model of opinion dynamics, one that started with a small share of extremists. They found three endings: the middle, both extremes, and a single extreme.

I designed and ran these simulations with AI. Axelrod's model of culture is his design. I only ran it again. The numbers in the rules are examples. The results show what happens inside my rules. They do not prove that the real world works this way.

The rules, settings, code and results are [on GitHub](https://github.com/jameskwon07/testing-ideas-with-simulation/tree/main/one-world-or-two-extremes), including what happened in each of the other attempts. You can also [try this opinion model in your browser]({{ "/try/one-world-or-two-extremes/" | relative_url }}): change how often people meet inside their own camp, and watch the ending change.

## Which world is more dangerous?

So there was a world that gathers into one, and a world that splits into two extremes.

Then which one is more dangerous? That is what I came to want to see next.

*[Who I am and how these posts are made]({{ "/about/" | relative_url }})*

*Previous: [Why Was I Improving Someone Else's Simulation? A Change of Direction]({% post_url 2026-12-19-why-was-i-improving-someone-elses-simulation %})*
