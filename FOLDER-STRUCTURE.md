# Ghuri Trips

    index.html                 Home
    404.html
    pages/
      tours.html               Tour list with filters
      tour-details.html        One page for every tour (?id=)
      booking.html             Booking summary and form
      destinations.html
      destination-details.html One page for every place (?id=)
      custom-trip.html         Plan my trip
      saved.html               Compare saved tours
      gallery.html  about.html  contact.html
      blog.html  blog-details.html (?id=)
      privacy.html  terms.html
    assets/
      css/input.css            Edit this, then build
      css/output.css           Built file
      js/common.js             Header, carousels, animation
      js/home.js               Map, season wheel, cost counter, packing list
      js/pages.js              Filters, booking, forms, saved tours
      js/data.js  tours.js     Tour and place data
      js/preline.js
      images/
    package.json

## Run

    npm install
    npm run build      (npm run dev to watch)

Upload everything except node_modules.

## Before going live

1. Replace the phone, WhatsApp number (in the pages and in assets/js), email, address and social links.
2. Prices, departure days, months, travel times and day plans are examples. Use real ones.
3. Tour data is in the HTML and in data.js and tours.js. Change all of them.
4. Forms send nothing by themselves. They open a WhatsApp message. There is no online payment.
5. Photos load from Unsplash (and one from Pexels). Check each one, or use your own.
6. The home video is a free Pexels clip (pexels.com/video/29175011) by Fazlul Kader Chowdhury, loaded from Pexels. To use your own, put the file in assets/video/ and change data-film and the image in index.html.
7. Check current travel rules (for example the Saint Martin travel pass) and have the legal pages reviewed.
