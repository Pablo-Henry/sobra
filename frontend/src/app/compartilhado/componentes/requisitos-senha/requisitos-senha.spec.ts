import { TestBed } from '@angular/core/testing';
import { RequisitosSenha } from './requisitos-senha';

describe('RequisitosSenha', () => {
  it('mostra os 4 requisitos como não atendidos para uma senha vazia', () => {
    const fixture = TestBed.createComponent(RequisitosSenha);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const itens = compiled.querySelectorAll('.requisitos-senha__item');
    expect(itens.length).toBe(4);
    itens.forEach((item) => {
      expect(item.classList.contains('requisitos-senha__item--ok')).toBe(false);
    });
  });

  it('marca todos os requisitos como atendidos para uma senha forte', () => {
    const fixture = TestBed.createComponent(RequisitosSenha);
    fixture.componentRef.setInput('senha', 'Abc123!@');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const itens = compiled.querySelectorAll('.requisitos-senha__item');
    itens.forEach((item) => {
      expect(item.classList.contains('requisitos-senha__item--ok')).toBe(true);
    });
  });

  it('marca só o tamanho como pendente quando falta um caractere especial', () => {
    const fixture = TestBed.createComponent(RequisitosSenha);
    fixture.componentRef.setInput('senha', 'abcdefg1');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const itens = compiled.querySelectorAll('.requisitos-senha__item');
    expect(itens[0].classList.contains('requisitos-senha__item--ok')).toBe(true);
    expect(itens[3].classList.contains('requisitos-senha__item--ok')).toBe(false);
  });
});
