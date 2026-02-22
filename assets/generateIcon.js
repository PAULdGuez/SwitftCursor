const fs = require('fs');
const path = require('path');
const pngToIco = require('png-to-ico');

const assetsDir = __dirname;
const pngPath = path.join(assetsDir, 'placeholder.png');
const icoPath = path.join(assetsDir, 'icon.ico');

// Ensure the assets directory exists
if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
}

// Write a transparent 1x1 placeholder png if none exists
if (!fs.existsSync(pngPath)) {
    console.log('Generating fallback placeholder.png in assets...');
    const base64px = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==";
    fs.writeFileSync(pngPath, Buffer.from(base64px, 'base64'));
}

pngToIco(pngPath)
    .then(buf => {
        fs.writeFileSync(icoPath, buf);
        console.log('Successfully generated assets/icon.ico - you can now run the app or build it!');
    })
    .catch(err => {
        console.error('Failed to generate ico:', err);
    });
