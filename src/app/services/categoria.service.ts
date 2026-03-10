import { Injectable } from '@angular/core';

export interface Categoria {
    id: number;
    nombre: string;
}

@Injectable({
    providedIn: 'root'
})
export class CategoriaService {

    private categorias: Categoria[] = [
        { id: 1, nombre: 'Comida' },
        { id: 2, nombre: 'Transporte' },
        { id: 3, nombre: 'Servicios' },
        { id: 4, nombre: 'Otros' },
    ];

    obtenerCategorias(): Categoria[] {
        return this.categorias;
    }

    agregarCategoria(nombre: string) {

        const nuevaCategoria: Categoria = {
            id: Date.now(),
            nombre
        };

        this.categorias.unshift(nuevaCategoria);

    }

    editarCategoria(id: number, nombre: string) {

        const categoria = this.categorias.find(c => c.id === id);

        if (categoria) {
            categoria.nombre = nombre;
        }

    }

    eliminarCategoria(id: number) {

        this.categorias = this.categorias.filter(c => c.id !== id);

    }

}