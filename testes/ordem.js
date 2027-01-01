// Usado pelos testes de fluxo: quando a lista do treino aparece, abre o próximo sugerido, na ordem do plano.
addEventListener('DOMContentLoaded',()=>new MutationObserver(()=>{const b=document.querySelector('.rod [data-a=vai]');if(b&&!document.querySelector('dialog[open]')&&window._t)b.click()}).observe(document.body,{childList:true,subtree:true}));
// Passa um movimento do aquecimento ou do alongamento: inicia e conclui.
window.PULA=()=>{document.querySelector('[data-a=inicia]').click();document.querySelector('[data-a=segue]').click()};
