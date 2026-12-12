# Pizzeria - Website 🍕🍹🍽️

This project is a website for a pizzeria, where customers can view the menu of pizzas and beverages 🍕🍹, learn about the location and opening hours 🗺️⏰, and get information about the pizzeria's mission, vision, and values 🚀.

## Key Features 🎯

- **Pizza and Beverage Menu**: Users can explore the available pizza and beverage menu at the pizzeria. Each menu item displays an image, name, description, and price 💰.

- **Location and Contact**: The pizzeria's location is showcased on a Google Maps map along with the address and contact phone number ☎️. Customers can also communicate via WhatsApp with just one click 📲.

- **Dark Mode**: A "Dark Mode" button is implemented to allow users to switch between light and dark appearances based on their preferences 🌙.

- **Mission, Vision, and Values**: The pizzeria shares its mission, vision, and values in a dedicated section for customers to better understand the company's philosophy 🌟.

- **Real-Time Updates**: The menus and the Mission, Vision, and Values section are automatically updated in real-time using Firebase Cloud Firestore ⚡️. This allows the page administrator to modify menu items and other relevant information from a Firebase control panel.

- **Image Storage**: Firebase Storage is used to store pizza and beverage images, enabling high-quality image loading and display on the page 🖼️.

## Technologies Used 🛠️

- **HTML**: The basic structure of the webpage is implemented using HTML.

- **CSS and Bootstrap**: CSS is used for styling the page, and Bootstrap is employed to enhance appearance and responsiveness.

- **JavaScript, Firebase Firestore, and Storage**: JavaScript handles dynamic functionality, and Firebase Firestore is used as the database to store and update menu items and company information in real-time. Firebase Storage is used to store and retrieve pizza and beverage images.

## Project Structure 📁

```
.
├── user/
│   ├── index.html          # Customer-facing page: menu, hours, location, WhatsApp order
│   ├── styles.css          # Design system with two themes (oven / flour)
│   ├── app.js              # Menu rendering, tabs, open/closed status, WhatsApp link, theme
│   └── menu-local.js       # Built-in menu used when Firebase is not configured
├── admin/
│   ├── admin.html          # Administration panel: manage menu items
│   ├── edit.html           # Edit an existing menu item
│   ├── stylesAdmin.css     # Styles for the administration panel
│   └── stylesEdit.css      # Styles for the edit screen
├── img/                    # Local images used by the site
└── config.js               # Firebase configuration (Firestore and Storage)
```

> The site has **two entry points**: `user/index.html` for customers and
> `admin/admin.html` for the administrator, who can add and edit menu items
> without touching any code.

## Installation and Setup 🚀

1. Download the repository or clone the project to your local machine.

2. Serve the folder (for example `python -m http.server 5174`) and open `http://localhost:5174/user/`. The page works out of the box with the built-in menu in `user/menu-local.js`; no Firebase needed. You can also open `admin/admin.html` to view the customer-facing page, or `admin/admin.html` to open the administration panel.

3. (Optional) To edit the menu without touching code, configure your own Firebase project following Firebase instructions. Obtain the configuration credentials, including the "API Key," and ensure you replace the `firebaseConfig` variable in the `config.js` file with your own credentials provided by Firebase.

4. Create a Cloud Firestore database in Firebase with the necessary collections for pizza and beverage menus and the Mission, Vision, and Values section.

5. Store pizza and beverage images in Firebase Storage and set each item's `imagen` field to its URL.

## Additional Notes 📝

- Business data (WhatsApp number, hours) lives at the top of `user/app.js`; address and phone also appear in `user/index.html`.

- Remember to keep your Firebase credentials and other sensitive data secure. Avoid sharing confidential information in public spaces.

## Contribution 🤝

If you wish to contribute to this project or report issues, you can do so by submitting a Pull Request or opening an Issue in the repository.

## License ⚖️

This project is licensed under the MIT License. You can refer to the `LICENSE` file for more details.

---

## Author 👨‍💻

**Luis Gerardo Mancilla** — Systems Engineer
[Portfolio](https://luis3698.github.io/responsive-personal-portfolio/) ·
[LinkedIn](https://www.linkedin.com/in/luis-mancilla-750327374/) ·
[GitHub](https://github.com/luis3698)

## Créditos

- Foto de la pizza del inicio: [Husien Bisky](https://unsplash.com/@husien_bisky1) en [Unsplash](https://unsplash.com/photos/a-whole-pepperoni-pizza-on-a-dark-background-fHX9cScxh4o), bajo la [Licencia de Unsplash](https://unsplash.com/license).
