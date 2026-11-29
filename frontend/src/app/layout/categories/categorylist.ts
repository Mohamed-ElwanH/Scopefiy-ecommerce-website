import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoryService } from '../../core/services/category-service';
import { SubCategoryService } from '../../core/services/subCategory-service';
import { ICategory } from '../../core/models/category.model';
import { ISubCategory } from '../../core/models/subCategory.model';
import { getApiError } from '../../core/utils/get-api-error';

@Component({
  imports: [RouterLink],
  selector: 'app-categorylist',
  styleUrl: './categorylist.css',
  templateUrl: './categorylist.html',
})
export class Categorylist implements OnInit {
  constructor(
    private _categoryService: CategoryService,
    private _subCategoryService: SubCategoryService,
  ) {}
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  categories = signal<ICategory[]>([]);
  subCategories = signal<ISubCategory[]>([]);
  errorMessage = signal('');

  ngOnInit(): void {
    this._categoryService.getAllCategories().subscribe({
      //the server already filters deleted/inactive ones (M1)
      next: (res) => this.categories.set(res.data),
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
    this._subCategoryService.getAllSubCategories().subscribe({
      next: (res) => this.subCategories.set(res.data),
      error: (err) => console.log(err),
    });
  }

  subCategoriesOf(categoryId: string) {
    return this.subCategories().filter((s) => s.category === categoryId);
  }
}
