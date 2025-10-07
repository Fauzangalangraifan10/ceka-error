const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const { InjectManifest } = require('workbox-webpack-plugin');

module.exports = {
  entry: {
    app: path.resolve(__dirname, 'src/scripts/index.js'),
  },
  output: {
    filename: '[name].bundle.js',
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      filename: 'index.html',
      template: path.resolve(__dirname, 'src/index.html'),
    }),
    new CopyWebpackPlugin({
      patterns: [
        {
          from: path.resolve(__dirname, 'src/public/'),
          to: path.resolve(__dirname, 'dist/'),
        },
      ],
    }),
    new InjectManifest({
      swSrc: path.resolve(__dirname, 'src/scripts/sw.js'),
      swDest: 'sw.bundle.js',
      additionalManifestEntries: [
        // Aset yang sudah ada sebelumnya
        { url: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;700&display=swap', revision: null },
        { url: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', revision: null },
        { url: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', revision: null },

        // ✅ PERBAIKAN: Tambahkan URL untuk gambar marker Leaflet
        { url: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png', revision: null },
        { url: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png', revision: null },
        { url: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png', revision: null },
      ],
    }),
  ],
};