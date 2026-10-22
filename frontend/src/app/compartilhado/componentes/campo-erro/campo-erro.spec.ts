import { ChangeDetectorRef } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { CampoErro } from './campo-erro';

describe('CampoErro', () => {
  it('não mostra nada quando o campo ainda não foi tocado', () => {
    const fixture = TestBed.createComponent(CampoErro);
    const controle = new FormControl('', Validators.required);
    fixture.componentRef.setInput('controle', controle);
    fixture.componentRef.setInput('mensagens', { required: 'Preencha este campo.' });
    fixture.componentRef.setInput('idCampo', 'nome');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.campo-erro')).toBeNull();
  });

  it('mostra a primeira mensagem quando o campo está tocado e inválido', () => {
    const fixture = TestBed.createComponent(CampoErro);
    const controle = new FormControl('', Validators.required);
    controle.markAsTouched();
    fixture.componentRef.setInput('controle', controle);
    fixture.componentRef.setInput('mensagens', { required: 'Preencha este campo.' });
    fixture.componentRef.setInput('idCampo', 'nome');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const elementoErro = compiled.querySelector('.campo-erro');
    expect(elementoErro?.textContent).toContain('Preencha este campo.');
    expect(elementoErro?.id).toBe('nome-erro');
  });

  it('some quando o campo fica válido', () => {
    const fixture = TestBed.createComponent(CampoErro);
    const controle = new FormControl('', Validators.required);
    controle.markAsTouched();
    fixture.componentRef.setInput('controle', controle);
    fixture.componentRef.setInput('mensagens', { required: 'Preencha este campo.' });
    fixture.componentRef.setInput('idCampo', 'nome');
    fixture.detectChanges();

    controle.setValue('Ana');
    // Fora de um evento do DOM, o Angular (zoneless) não percebe sozinho a mudança no FormControl.
    fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.campo-erro')).toBeNull();
  });
});
