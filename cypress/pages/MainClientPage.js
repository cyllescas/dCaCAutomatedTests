import { REACT_TEXTS } from '../support/data/representante_data'

class MainClientPage{
    mainTopNavbar(){
        return cy.get('#top')
    }
    
    topBanner(){
        return cy.get('.top-banner', { timeout: 60000 })
    }
    userMenu(){
        return cy.get('#div_log_out', { timeout: 60000 })
    }
    mainBody(){
        return cy.get('#new_wraper', { timeout: 60000 });
    }
    mainTitleTendenciasDelMercado(){
        return cy.get('.contenedor_primario_escritorio > .titulo_secciones_home', { timeout: 60000 });
    }
    mainCotizarButton(){
        return cy.get('#btn_vender')
    }

    // DCP REACT opens the React app in the same tab. Its href and the landing URL carry tokens (TST-AGT-002):
    // the link is only clicked, never read, logged, aliased or wrapped.
    dcpReactLink(){
        return cy.contains('a', REACT_TEXTS.DCP_REACT_LINK, { timeout: 60000, log: false })
    }
    openReactViaDcp(){
        return this.dcpReactLink().click({ log: false })
    }

}
export default new MainClientPage();