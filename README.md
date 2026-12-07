# A5
## Authors
Names: Narayan Venkataramana

Emails: narayakv@uci.edu

Group: A5 41

Note: the README template uses the word "app" to mean the "website" OR "mobile app" you build for this project.

## Project Basics
1. What framework(s) did you use?

I used Angular with TypeScript, HTML, and CSS for SLAP Fantasy. I aslo used Chart.js to create
interactive charts and Angular's HttpClient to retrieve live fantasy football data from the
Sleeper API.

2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either 
what file to open or what command(s) to run.

Node.js and npm are required to run my application.

From the root project directoy, run these commands:

```bash
cd slap-fantasy
npm install
npm start
```

Once the server is running, open
http://localhost:4200 in a web browser.

To use the application's features, enter a valid Sleeper
username and select a season. My username is Naani3, so you can
use that and select the 2026 season onthe Home Page. I recommend selecting
the GGS league to explore the application's features. Selecting a league will
also provide access to the other three pages.

3. How long, in hours, did it take you to complete this assignment?

Approximately 25 hours.

4. What online resources did you consult when completing this assignment? List specific URLs, and cite example 
queries given to any AI tools.

- ChatGPT: https://www.chatgpt.com 
    Used throughout the development process for planning, implementation help, debugging,
    styling, and testing.

    Example queries:
    - How to retrieve league data using the Sleeper API
    - How to calculate all-play records, expected wins, and luck scores
    - How to create clickable table columns
    - How to create reusable charts using Chart.js
    - How to make the team name column sticky when scrolling horizontally on mobile
    - How to resolve Angular loading and compilation issues. For example, there were several times
      when my application was just repeatedly loading and I didn't know why.

- Sleeper API: https://docs.sleeper.com/
- Chart.js: https://www.chartjs.org/docs/latest/
- Angular dev: https://angular.dev/

5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?

I did this individually and did not consult any other people.

## Requirements
### Overall
6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

12/10
- 1/1 Styling
- 1/1 Re-used Component
- 1/1 Multiple pages
- 2/2 Interactivity
- 3/3 Advanced feature
- 2/2 Use of design/ accessibility principle (1 base + 1 bonus)
- 2/2 Overall compelling submission (1 base + 1 bonus)

### Part 1: Styling
7. In a couple of sentences, describe what **styling** you applied to your app to differentiate it from your 
framework's default components. Make sure to point out your colors, font, and other CSS property.

I wanted SLAP Fantasy to have a modern appearance that is similar to many sports analytics dashboards
rather than a regular Angular application. I used a consistent dark navy color scheme with sky blue and
amber accents and used Inter as the preferred font throughout the application. I also used rounded borders,
shadows, consistent spacing, hover effects, and card-based layouts to create a smooth, cohesive design
on all four pages.


### Part 2: Basic features
In a couple of sentences each, describe your app's ...

8. re-usable components.

I created a reusable header component that shows the SLAP Fantasy branding and navigation on all
four pages. I also created a reusable performance chart component using Chart.js that can accept
different chart configurations, which allowed me to display both weekly scoring performance and
actual wins versus expected wins without writing the chart implementation twice.

9. pages.

SLAP Fantasy has four pages: Home, League Overview, Team Analysis, and Weekly Results. The Home
page allows users to search for their Sleeper leagues, while the remaining three pages allow users to
explore leage standings and advanced statistics, individual team performance, and weekly matchups
and scoring rankings. The navigation links for these three pages only appear after a user selects
a league to because they require a league selection to display their advanced stats.

10. interactive feature(s).

Users can enter their Sleeper username, select a season, and choose a league to analyze. Within each
league, users can sort the standings by different statistics in ascending or descending order, select
individual teams to update performance charts and statistics, and select different weeks to view matchup results.
Users can also hover over charts to view specific data values and toggle data on or off in the weekly scoring
performance chart by clicking on their legend labels. This allows users to customize the chart and focus on their
team's scores, opponent scores, or league averages.

### Part 3: Advanced feature
11. What advanced feature did your app implement? In **about a paragraph**, describe the feature, making sure to 
justify how it meaningfully impacts the user experience.

The advanced feature of SLAP Fantasy is its integration with the Sleeper API and its ability to calculate
advanced fantasy football statistics. The application makes multiple API requests using parameters like usernames, 
user IDs, league IDs, seasons, and week numbers to retrieve league information, rosters, and historical matchup 
data. I then use this data to calculate advnaced statistics like all-play records, expected wins, luck scores,
and average opponent scores. These stats let users evaluate how their teams perform beyond the traditional win-loss
record, which never tells the full story. For example, a team with a losing record could actually be one of the 
best performing teams in its league but because of a difficult schedule or unfavorable matchups, their record does
not reflect it. SLAP Fantasy also presents the stats in sortable tables and interactive charts, making it easy for
users to look at their team trends, compare their team with others, and overall better understand their true
fantasy football performance.

### Part 4: Design & accessibility
12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to 
justify both **WHY that principle mattered** to prioritize for your app specifically, and HOW that principle is 
demonstrated in your app's functionality.

I prioritized responsive site design and accesible site features when developing SLAP Fantasy. Since many fantasy 
football managers view their teams on their phones, I needed the application to provide a good user experience on
both desktop and mobile devices. I implemented responsive layouts, charts that adjust to different screen sizes,
and horizontally scrolling tables. I also made the team name column sticky on mobile so that users can still
see which team's statistics they are viewing while scrolling horizontally. Also, the navigation only shows
league-specific pages after a league has been selected to avoid unnecessary clutter. As someone who is colorblind,
I know how annoying it can be when applications use similar colors to differentiate meaning. Therefore, I used
different line styles and point shapes in the weekly scoring performance chart, clear win and loss labels, and
positive and negative signs for luck scores. I also implemented visible keyboard focus indicators. Overall, these 
design decisions make the application easier to navigate, understand, and use across different devices.


### Overall Compelling Submission:

Beyond the basic assignment requirements, I wanted SLAP Fantasy to be a functional application
that users could actually benefit from. The application combines real-world API data, custom
advanced stats calculations, interactive visualizations, sortable tables, and dynamic navigation
across four pages. It also supports multiple seasons, different league sizes, and
different regular-season schedules. I put a large amount of effort into creating a consistent visual identity
for SLAP Fantasy while making sure the application is still responsive and accessible. As a fantasy football
player myself, I created something that is actually useful to better understand my teams' performances
throughout the season.