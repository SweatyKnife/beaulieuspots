# Beaulieuspots

Build an app that Create a mobile-first web application called "Campus Survival".

CONCEPT:
An unofficial, humorous student survival guide for a university campus. It should look like a polished, modern navigation application, but have funny category names and descriptions.

DESIGN:

Modern, minimalist interface.

Clean and attractive design.

Mobile-first, designed primarily for iPhone and Android.

Map should occupy most of the screen.

Use a light, muted colour palette with green accents.

Smooth animations and transitions.

Professional-looking icons and typography.

MAIN SCREEN:

Display an interactive campus map - dark themed if possible, overall cool design

On the left side there should be an icon that opens up a simple drawer-like window 

Add a category filter button that opens a sliding side drawer. - the drawer itself is just minimalistic, flat 

Include an "All locations" option.

Include these categories:

Chill Poop Spots (toilets)

Coffee Machines

Vending Machines

Chill Spots

Charging Stations

Water Fountains

Food Spots

MAP FUNCTIONALITY:

Display locations as clickable markers.

Give each category a distinct marker icon.

Clicking a marker opens an information card.

Filtering by category should hide all markers that don't belong to the selected categories.

Allow multiple categories to be selected simultaneously.

Selecting All should display every location.

LOCATION INFORMATION:
Each location should eventually support:

Name

Category

Description

Building

Floor

Coordinates

Star rating

IMPORTANT:
For this first version, use realistic placeholder locations and sample data.
Do not implement user accounts, reviews, or a database yet.

TECHNICAL:

Build this as a responsive web application.

Use React.

Use Leaflet with OpenStreetMap for the interactive map.

Make the interface work well on mobile and desktop.

Focus on creating a functional application, not just a static visual mockup.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/adb6e483-dad0-4fac-9856-7ca2dc378ac8).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
