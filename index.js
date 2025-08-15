require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const bodyParser = require('body-parser');

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

app.use(bodyParser.urlencoded({ extended: false }));

let urlDatabase = [];
let shortUrlCounter = 1;


app.post('/api/shorturl', (req, res) => {
	const originalUrl = req.body.url;
	let urlObject;

	try {
		urlObject = new URL(originalUrl);
	} catch (e) {
		return res.json({
			error: 'invalid url'
		});
	};

	if (urlObject.protocol !== 'http:' && urlObject.protocol !== 'https:') {
		return res.json({ error: 'invalid url' });
	};

	const existingUrl = urlDatabase.find(item => item.original_url === originalUrl);

	if (existingUrl) {
		res.json({
			original_url: existingUrl.original_url,
			short_url: existingUrl.short_url
		});
	} else {
		const newUrlEntry = {
			original_url: originalUrl,
			short_url: shortUrlCounter
		};
		urlDatabase.push(newUrlEntry);
		shortUrlCounter++;
		res.json({
			original_url: newUrlEntry.original_url,
			short_url: newUrlEntry.short_url
		});
	};
});

app.get('/api/shorturl/:short_url', (req, res) => {
	var shortUrl = parseInt(req.params.short_url);

	var urlEntry = urlDatabase.find(item => item.short_url === shortUrl);

	if (urlEntry) {
		res.redirect(urlEntry.original_url);
	} else {
		res.status(404).json({
			error: "No short URL found for given input"
		});
	};
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
