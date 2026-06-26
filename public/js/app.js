class Component extends DCLogic {
  componentDidMount(){ this.applyAccent(); this.setupMotion(); }
  componentWillUnmount(){
    if(this._onScroll){ window.removeEventListener('scroll', this._onScroll, true); window.removeEventListener('resize', this._onScroll); }
  }
  setupMotion(){
    const stagger = (sel, step) => document.querySelectorAll(sel).forEach((el,i)=>{ el.classList.add('reveal'); el.style.transitionDelay = ((i%4)*step)+'ms'; });
    stagger('.grid-members > div', 90);
    stagger('.grid-singles > div', 90);
    stagger('.agenda-list > a', 70);
    const els = [...document.querySelectorAll('.reveal')];
    const header = document.querySelector('#top');
    const bg = document.getElementById('hero-bg');
    let ticking = false;
    const check = () => {
      const vh = window.innerHeight || 800;
      for (const el of els){
        if (!el.classList.contains('in') && el.getBoundingClientRect().top < vh * 0.9) el.classList.add('in');
      }
      if (bg && header){
        const top = header.getBoundingClientRect().top;
        bg.style.transform = 'translateY(' + (-top * 0.16).toFixed(1) + 'px) scale(1.08)';
      }
      ticking = false;
    };
    this._onScroll = () => { if (!ticking){ ticking = true; requestAnimationFrame(check); } };
    // capture:true so scroll from ANY inner scroll container is caught (scroll doesn't bubble)
    window.addEventListener('scroll', this._onScroll, { passive:true, capture:true });
    window.addEventListener('resize', this._onScroll, { passive:true });
    check();
    // re-run shortly after mount in case layout/fonts shift the fold
    setTimeout(check, 300);
  }
  componentDidUpdate(){ this.applyAccent(); }
  applyAccent(){
    const c = this.props.accentColor;
    if (c) document.body.style.setProperty('--accent', c);
    const past = document.getElementById('past-shows');
    if (past) past.style.display = (this.props.showPastShows === false) ? 'none' : '';
  }
  renderVals(){
    return {
      onSubmit: (e) => { e.preventDefault(); alert('Obrigado! Sua mensagem foi registrada. (Conecte este formulário a um e-mail ou serviço real para receber as mensagens.)'); }
    };
  }
}