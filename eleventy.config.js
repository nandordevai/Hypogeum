import scrape from 'html-metadata';
import path from "node:path";
import * as sass from "sass";
import { readFileSync, writeFileSync } from 'fs';
import { EleventyRenderPlugin } from '@11ty/eleventy';

const bandcamp = JSON.parse(readFileSync('./_data/bandcamp.json'));
const isProduction = process.env.ELEVENTY_RUN_MODE === 'build';

export default function (config) {
    config.setTemplateFormats([
        'md',
        'css',
        'njk',
        'js',
    ]);
    config.addTemplateFormats('scss');
    config.addPassthroughCopy('src/img');
    config.addPassthroughCopy('src/js');
    config.addPassthroughCopy('src/fonts');
    config.addPassthroughCopy('src/assets');
    config.addPassthroughCopy({ 'src/scss/main.css': 'main.css' });
    config.addPassthroughCopy({ 'src/CNAME': 'CNAME' });
    config.addPlugin(EleventyRenderPlugin);
    config.addWatchTarget('src/scss');
    config.setDataDeepMerge(true);
    config.setFrontMatterParsingOptions({ excerpt: true, excerpt_separator: '<!-- more -->' });

    // preprocessor

    config.addPreprocessor('drafts', 'md', (data, _content) => {
        if (data.draft && isProduction) {
            return false;
        }
    });

    config.addPreprocessor('heading', 'md', (data, content) => {
        if (data.tags?.includes('post') || data.tags?.includes('page')) {
            return content.replaceAll('# ', '## ');
        }
    });

    // shortcode

    config.addShortcode('mixcloud', (url) => {
        const parts = url.split('/').filter(item => item !== '');
        return `<iframe width="100%" height="130" src="https://player-widget.mixcloud.com/widget/iframe/?26=1&hide_cover=1&hide_artwork=1&feed=%2F${parts[2]}%2F${parts[3]}%2F" allow="encrypted-media; fullscreen; autoplay; idle-detection; speaker-selection; web-share;" ></iframe>`
    });

    config.addShortcode('bandcamp', async (url) => {
        if (!bandcamp[url]) {
            try {
                const meta = await scrape(url);
                bandcamp[url] = { videoURL: meta.openGraph.video.url, title: meta.openGraph.title };
                writeFileSync('./_data/bandcamp.json', JSON.stringify(bandcamp));
            } catch (err) {
                return `<a href="${url}">Bandcamp</a>`;
            }
        }
        return `<iframe class="bandcamp" style="border: 0; width: 100%; height: 120px;" src="${bandcamp[url].videoURL}" seamless><a href="${url}">${bandcamp[url].title}</a></iframe>`;

    });

    config.addShortcode('youtube', (url) => {
        const src = url.replace('watch?v=', 'embed/');
        return `<iframe class="youtube" src="${src}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    });

    config.addPairedShortcode('tracklist', (items) => {
        return `
        <ol class="mixtape__tracklist">
            ${items.trim().split('\n').map(line => `<li class="mixtape__track">${line}</li>`).join('')}
        </ol>
        `;
    });

    // collection

    config.addCollection('menu', (collection) => {
        return collection.getFilteredByTag('page').sort((a, b) => a.data.order - b.data.order);
    });

    config.addCollection('indexFeatured', (collection) => {
        const columns = [];
        for (let i = 0; i < 3; i++) {
            columns[i] = collection.getAll()
                .filter(item => item.data.indexCol === i + 1)
                .sort((a, b) => a.data.indexPos - b.data.indexPos);
        }
        return columns;
    });

    config.addCollection('mixtapes', (collection) => {
        console.log(collection.getAll()
            .filter(item => item.data.column === 'Mixtape')
            .sort((a, b) => a.data.date - b.data.date)
            .slice(0, 1));
        return collection.getAll()
            .filter(item => item.data.column === 'Mixtape')
            .sort((a, b) => a.data.date - b.data.date)
            .slice(0, 1);
    });

    // TODO: archive

    // extension

    config.addExtension('scss', {
        outputFileExtension: 'css',
        useLayouts: false,
        compileOptions: {
            permalink: function (_contents, inputPath) {
                let parsed = path.parse(inputPath);
                if (parsed.name.startsWith("_")) return false;

                return `/${parsed.name}.css`;
            }
        },
        compile: async function (inputContent, inputPath) {
            if (path.basename(inputPath).startsWith('_')) return;

            let result = sass.compileString(inputContent, {
                loadPaths: [
                    path.dirname(inputPath),
                    'src/scss'
                ]
            });
            this.addDependencies(inputPath, result.loadedUrls);
            return async () => result.css;
        },
    });

    return {
        htmlTemplateEngine: 'njk',
        dir: {
            input: 'src',
            output: 'docs',
            layouts: '../_layouts',
            includes: '../_includes',
        },
    };
}