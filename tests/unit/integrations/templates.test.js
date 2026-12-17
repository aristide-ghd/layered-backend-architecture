const { emailVerificationCode } = require('../../../src/integrations/email/templates');
const { layout } = require('../../../src/integrations/email/templates/layout');
const { button } = require('../../../src/integrations/email/templates/partials/button');

describe('integrations/email/templates', () => {
    it('génère le HTML du code de vérification en échappant les données', () => {
        // Act
        const html = emailVerificationCode({
            name: '<script>alert(1)</script>',
            code: '<b>123456</b>',
            expiresInMinutes: 10,
        });

        // Assert
        expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
        expect(html).toContain('&lt;b&gt;123456&lt;/b&gt;');
        expect(html).not.toContain('<script>alert(1)</script>');
        expect(html).toContain('10 minutes');
        expect(html).toContain('Vérification de votre adresse email');
    });

    it('fournit un layout HTML avec titre échappé', () => {
        // Act
        const html = layout({
            title: '<Titre>',
            titleColor: 'red',
            children: '<p>Contenu</p>',
        });

        // Assert
        expect(html).toContain('&lt;Titre&gt;');
        expect(html).toContain('<p>Contenu</p>');
        expect(html).toContain('color: red');
    });

    it('fournit un bouton HTML avec url et libellé échappés', () => {
        // Act
        const html = button({
            url: 'https://example.com/?a=1&b="2"',
            label: '<Valider>',
        });

        // Assert
        expect(html).toContain('href="https://example.com/?a=1&amp;b=&quot;2&quot;"');
        expect(html).toContain('&lt;Valider&gt;');
    });
});
