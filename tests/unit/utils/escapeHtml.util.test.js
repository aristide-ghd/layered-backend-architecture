const { escapeHtml } = require('../../../src/utils');

describe('utils/escapeHtml', () => {
    it('neutralise les caractères HTML dangereux', () => {
        // Act
        const result = escapeHtml(`<script>alert("x") & 'y'</script>`);

        // Assert
        expect(result).toBe('&lt;script&gt;alert(&quot;x&quot;) &amp; &#39;y&#39;&lt;/script&gt;');
    });

    it('convertit une valeur absente en chaîne vide', () => {
        // Act & Assert
        expect(escapeHtml()).toBe('');
        expect(escapeHtml(null)).toBe('null');
    });

    it('laisse intact un texte sans caractère spécial', () => {
        // Act & Assert
        expect(escapeHtml('Bonjour Alice')).toBe('Bonjour Alice');
    });
});
