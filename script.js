const form = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const status = document.getElementById("status");
const imageContainer = document.getElementById("image-container");

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const query = searchInput.value.trim();

    if (query === "") {
        status.textContent = "Please enter a search word.";
        return;
    }

    searchImages(query);
});

async function searchImages(query) {
    // Clear old images
    imageContainer.innerHTML = "";

    // Show loading state
    status.innerHTML = '<span class="spinner"></span> Searching...';

    const url = "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=" +
        encodeURIComponent(query) +
        "&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url&iiurlwidth=400&format=json&origin=*";

    try {


        // Always ask the network, never the cache
        const response = await fetch(url, { cache: "no-store" });
        

        if (!response.ok) {
            throw new Error("Network error");
        }

        const data = await response.json();
        const items = Object.values(data.query?.pages || {});

        // Empty state
        if (items.length === 0) {
            status.textContent = "No results found. Try another search.";
            return;
        }

        // Show result count
        status.textContent = "Showing " + items.length + " results for " + query;

        // Display images
        items.forEach(function (item) {
            const imageUrl = item.imageinfo?.[0]?.thumburl;

            if (!imageUrl) {
                return;
            }

            const card = document.createElement("div");
            card.className = "image-card";

            const image = document.createElement("img");
            image.src = imageUrl;
            image.alt = item.title;
            image.loading = "lazy";

            const title = document.createElement("p");
            title.textContent = item.title.replace("File:", "");

            card.appendChild(image);
            card.appendChild(title);
            imageContainer.appendChild(card);
        });
    } catch (error) {
        // Error state
        status.textContent = "Something went wrong. Please try again.";
        imageContainer.innerHTML = "";
    }
}