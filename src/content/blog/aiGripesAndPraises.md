---
title: "[Draft] A Software Engineer's Perspective: AI Gripes and Praises"
description: "The parts of AI that excite me as a software engineer, and the parts that frustrate (and worry) me."
pubDate: "2026-11-13"
featured: true
featuredRank: 1
category: "tech"
tags: ["ai", "perspective", "pro/con"]
sectionNav: "h2"
tldr:
  - label: "Gripes"
    href: "#gripes"
    tone: "negative"
    text: "Ship-more pressure and context switching. Culture and rewards falling behind. More reviews, less ownership, and forced-fit AI."
  - label: "Praises"
    href: "#praises"
    tone: "positive"
    text: "Much faster idea-to-code turnaround. Fewer mundane tasks. New possibilities in healthcare, math, and beyond."
disclaimer: |
  These views are my own and don't represent my employer. Please also note that I am sharing my personal experience so other devs experiencing similar things feel less alone. I am not intending to blashpheme my employer, as many of these issues are industry-wide currently and an unavoidable side-affect of an innovation wave.

  I wanted to keep this article focused primarily on developer experience, so I avoided mentioning other concerning societal implications of superintelligence such as deepfakes, genai spam content, mental health, weapons development,  artistic implications, etc. Those are real concerns that we must keep an eye on.
---
Everyone inside and outside of tech seems to have an opinion about AI right now. I'm lucky to have a front seat to this transformation.

As a software engineer at Microsoft, AI has been thrust into my life like a tidal wave. For better or for worse, it's here. I *mostly* agree with AI advocates that say "the train is coming and we must get on board". If bad actors, competing businesses, foreign adversaries, etc are going to use this new technology to improve, we will be vulnerable if we ignore it.

BUT I'll be the first to admit that I can't predict the future. And with many new inventions, there are many moral shades of grey. There are right ways to go about it and wrong ways. There are major risks and tradeoffs. However, the point of this list isn't to write a detailed essay that dissects the complexity and moral ambiguity of this "AI Era". 

I wanted to share my experiences with the positive and negative ways that AI has altered my day-to-day as a Software Engineer. To my fellow devs, I'd love to hear if you relate to any of these or if you have additional perspectives. Lastly, know that you are infinitely more valuable than any AI model-- simply because you're a living, breathing, human ❤️.  

## Gripes

### The "move faster or fall behind" pressure
![A hamster running as fast as it can on a wheel](../../images/hamster-wheel.gif "[How it feels trying to keep up with expectations in an AI world]")

The message I keep hearing is the same: use AI, ship more, or you will fall behind. Employees who can't get on the train will, frankly, be let go... I do appreciate the managers who give realistic advice to prevent people from being blindsided with negative performance reviews and job eliminations... Unfortunately, individual devs and lower-level managers have no control over broad company strategy. Even C-suite employees have to answer to the board who demands ROI from the *insane* amount of AI buildout expenditure. However, ==simply demanding a certain level of ROI doesn't automatically mean these new AI tools enable it.==

It's true that agentic coding has significantly increased the rate at which developers can churn out code.[^github-study] But, a few questions remain. ==Firstly, does the increased output directly correlate to improved business outcomes-- meaning, the new features delivered are quality, maintainable, profitable, and *desired by customers*. Secondly, how is this increased output pressure affecting employees?==

The days when a developer was expected to simultaneously prioritize one or two core deliverables are over. I usually have at least 5 repositories open in VSCode at all times during the workday. And within them, numerous Github Copilot agents churning away at my prompts, burning through tokens like a wildfire. The output is insane. BUT the **constant** context switching is mentally overwhelming. "Hey Michelle can I have an update on this task?" Oh which osdfsdfsdf.....


And when the message from the top is "keep up or fall behind," it takes bravery to admit that you're drowning. which is exactly why I'm writing this.

![A triangle with Quality, Speed, and Work-life Balance at its three corners, and "Choose Two" in the middle.](../../images/graphics/quality-speed-balance.svg "[Caption]")

### Death of workplace culture
In response to this pressure, employees are discarding anything that is a hindrance to direct productivity. Asking someone how their day is going when pinging them in Teams used to be common courtesy, but now people are often too mentally overwhelmed or output-focused to participate in politeness. 

Employees haven't become this way of their own accord, this behavior is in direct (albeit probably subconscious) response to top-down deprioritization of workplace culture. The past few years of layoffs have rid of many of the local campus leaders that previously led employee morale events, community volunteering events, and Employee Resource Groups. When I joined Microsoft, there was a section on our bi-annual performance reviews where employees were asked to list their contributions toward building a more diverse and inclusive Microsoft. D&I fear-mongers might say this section was "promoting an agenda", but in practice, this section served as the place employees could list any volunteering, leadership, or soft-skills that differentiate their value outside of technical KPIs. The question, "how have you contributed to the success of others?" was also removed. Removing these sections (publicaly-available information), in my opinion, made a statement that in this "new era", anything not focused directly on tangible business ROI is not valued. Now, as to how many of these strategic priority changes can be correlated to AI, we will ever directly know...

But why should executives care? There is a plethora of research that shows mental wellbeing is correlated to improved business outcomes. It goes without saying that employees that are energized and typically happy at work are less likely to need sick leave, vacation, rage quit, etc. Of course, research also shows that a little pressure can be a motivator. But our bodies literally did not evolve to sustain the constant stress and anxiety 


> [!QUOTE]
> Even if companies are solely acting of a "bottom line" mindset, they should care about the mental wellbeing of their employees-- because stressed and burnt-out employees are less productive. [We Can't Automate Our Way Out of Burnout](/blog/humancapitalintech/).

> [!NOTE]
> **A few things that could help**
>
> None of these replaces realistic workloads or leadership valuing something beyond output. But there are ways to make work feel a little more human:
>
> - **Check in without needing anything.** When almost every Teams ping means another request or status update, even the notification sound starts to feel stressful. Occasionally reach out just to see how someone is doing, not as a warm-up to asking for a favor.
> - **Model healthy boundaries, not constant availability.** Offering unlimited time off or mental health days means less if nobody feels comfortable using them. Managers can set the example by acknowledging their own limits, taking time off, and actually disconnecting—while respecting employees’ privacy when they do the same.
> - **Create low-pressure ways to connect.** I set up a Power Automate workflow that posts an icebreaker in Teams every Wednesday for an asynchronous "Watercooler Wednesday." So far, people have shared pictures, hobbies, and little glimpses of their lives outside work. It's small, optional, and gives us something to talk about besides deliverables.
> - **Celebrate wins** 

### Delayed financial gratification 
And finally, with all of the back-breaking work developers are doing to keep a company from becoming impotent in this AI era, it is too early for the developers to see any of the profits trickle down. The output you're expecting from devs is say, 5x, but the incentive is a 1% annual merit increase that doesn't even match inflation. OKAY... 

### Fitting a square peg into a round hole
Along with the pressure to deliver faster with AI is the general pressure to integrate it into any feature possible. You see it with many businesses-- AI becoming a marketing buzzword in places where it doesn't add actual value. As a developer, we are continually brainstorming ways to modernize flows for better customer experience and value. However, SOME FEATURES SIMPLY DON'T NEED AI 😂.

### Public sentiment surrounding AI is *SO* different from inside big companies
Working in tech right now feels like you spend all day with people telling you the skies are blue, and the minute you leave work, everyone is saying that the skies are gray. All day, employees are informed that we must adopt AI or face employment consequences. Yet right outside those tech offices are citizens protesting the harmful affects of AI. Executives at Microsoft tell us that our datacenters partner with local communities to create thousands of new jobs

That disconnect isn't just something I'm imagining. The TL;DR of Stanford HAI's 2026 AI Index Report highlights a striking divide: **73% of AI experts expect AI to have a positive impact on how people do their jobs, compared with just 23% of the public.** That's a 50-percentage-point gap. Similar divides show up in expectations for the economy and medical care.[^ai-index-sentiment] That doesn't tell us who's right, but it helps explain why AI can feel like an obvious next step inside tech and a much harder sell outside it.

- boycotts
- Water usage
- my perspective-- bad actors will use it no matter what

### The code review burden
Meanwhile, a fair share of the satisfaction from owning, planning, and delivering the feature is gone. With agency, the whole definition of ownership is blurred. Is it "my accomplishment" if the agent fleshed out most of the logic? But it WILL be my neck on the line if it breaks. 

### Brain rot
Just as spell-check has significantly worsened my already average spelling skills, using AI for debugging 

- Coding myself out of a job

## Praises
Okay, now that I sound like a "negative Nancy", let's turn the tables and talk about some of the positives. 

### I mean... the rate which we can build stuff is truly impeccable
Probably the biggest pro of all and why the AI adoption will continue whether we like it or not -- the idea to implementation turnaround time is truly unprecedented.

<!-- gif: me prompting my agent while watching my fav show -->

<!-- gif: me prompting the agent then doing my laundry -->

### Mundane tasks are mostly no-more!

### Unprecedented innovation
Healthcare, mathematics, etc

Hopefully this was food for thought. Drop your experiences below! 👇

[^github-study]: **Test placeholder - replace before publishing.** [GitHub article title goes here](https://example.com). Add author/publisher, year, and an optional note about what this source supports.

[^ai-index-sentiment]: Stanford HAI, [*The 2026 AI Index Report*](https://hai.stanford.edu/ai-index/2026-ai-index-report), TL;DR, item 10. The report summary compares AI experts' and the public's expectations for AI's impact on jobs, the economy, and medical care; 2026 refers to the report's publication year, not necessarily the underlying survey year.
