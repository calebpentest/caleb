const i18n = require('i18n');
const path = require('path');

i18n.configure({
    locales: ['en', 'fr', 'es', 'pt'],
    defaultLocale: 'en',
    directory: path.join(__dirname, '../../locales'),
    objectNotation: true,
    updateFiles: false,
    syncFiles: false,
    api: {
        '__': '__',
        '__n': '__n'
    },
    register: global
});

module.exports = i18n;
