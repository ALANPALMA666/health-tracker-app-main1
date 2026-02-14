#!/bin/bash

echo "🔨 Building VitaFlow PWA..."

# Create build directory
BUILD_DIR="vitaflow-pwa-build"
rm -rf $BUILD_DIR
mkdir -p $BUILD_DIR

echo "📦 Copying files..."

# Copy all frontend files
cp frontend/index.html $BUILD_DIR/
cp frontend/styles.css $BUILD_DIR/
cp frontend/script-optimized.js $BUILD_DIR/
cp frontend/manifest.json $BUILD_DIR/
cp frontend/sw.js $BUILD_DIR/
cp frontend/icon-*.png $BUILD_DIR/ 2>/dev/null || echo "⚠️  Icons not found, using defaults"

# Create default icons if missing
if [ ! -f "$BUILD_DIR/icon-192.png" ]; then
    echo "🎨 Creating default icons..."
    # Create simple colored squares as placeholders
    convert -size 192x192 xc:"#4F46E5" -fill white -gravity center -pointsize 60 -annotate +0+0 "VF" $BUILD_DIR/icon-192.png 2>/dev/null || echo "📱 Add icon-192.png manually"
    convert -size 512x512 xc:"#4F46E5" -fill white -gravity center -pointsize 160 -annotate +0+0 "VF" $BUILD_DIR/icon-512.png 2>/dev/null || echo "📱 Add icon-512.png manually"
fi

# Create README for the build
cat > $BUILD_DIR/README.md << 'EOF'
# VitaFlow PWA Build

## Installation Options:

### 1. Web Server
Upload all files to any web server and access via HTTPS.

### 2. Local Testing
```bash
cd vitaflow-pwa-build
python3 -m http.server 8080
```
Then visit: http://localhost:8080

### 3. GitHub Pages
1. Create new GitHub repository
2. Upload all files
3. Enable GitHub Pages in repository settings

### 4. Netlify/Vercel
Drag and drop the entire folder to deploy instantly.

## Features:
- ✅ Offline functionality
- ✅ Installable as PWA
- ✅ AI Health Assistant
- ✅ Meal Planning
- ✅ Activity Tracking
- ✅ Responsive Design

## Files:
- index.html - Main app
- styles.css - Styling
- script-optimized.js - App logic
- manifest.json - PWA configuration
- sw.js - Service worker
- icon-*.png - App icons
EOF

# Create deployment script
cat > $BUILD_DIR/deploy.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting VitaFlow PWA..."
if command -v python3 &> /dev/null; then
    python3 -m http.server 8080
elif command -v python &> /dev/null; then
    python -m SimpleHTTPServer 8080
else
    echo "❌ Python not found. Upload files to web server."
fi
EOF

chmod +x $BUILD_DIR/deploy.sh

# Create zip package
echo "📦 Creating distribution package..."
zip -r vitaflow-pwa.zip $BUILD_DIR/ > /dev/null

echo ""
echo "✅ PWA Build Complete!"
echo ""
echo "📁 Build Directory: $BUILD_DIR/"
echo "📦 Distribution: vitaflow-pwa.zip"
echo ""
echo "🚀 Quick Deploy Options:"
echo "   Local: cd $BUILD_DIR && ./deploy.sh"
echo "   Upload: Drag vitaflow-pwa.zip to hosting service"
echo "   GitHub: Push $BUILD_DIR contents to repository"
echo ""
echo "🌐 The app will be installable as PWA when served over HTTPS"