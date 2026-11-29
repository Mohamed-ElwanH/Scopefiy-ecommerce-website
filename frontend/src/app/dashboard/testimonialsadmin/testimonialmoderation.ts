import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TestimonialService } from '../../core/services/testimonial-service';
import { ITestimonial } from '../../core/models/testimonial.model';
import { getApiError } from '../../core/utils/get-api-error';

@Component({
  imports: [DatePipe],
  selector: 'app-testimonialmoderation',
  styleUrl: './testimonialmoderation.css',
  templateUrl: './testimonialmoderation.html',
})
export class Testimonialmoderation implements OnInit {
  constructor(private _testimonialService: TestimonialService) {}
  //signals: in a zoneless app, subscribe() writes must schedule CD themselves
  testimonials = signal<ITestimonial[]>([]);
  errorMessage = signal('');
  successMessage = signal('');

  ngOnInit(): void {
    this.load();
  }

  load() {
    this._testimonialService.getAllTestimonials().subscribe({
      next: (res) => this.testimonials.set(res.data),
      error: (err) => this.errorMessage.set(getApiError(err)),
    });
  }

  approve(testimonial: ITestimonial) {
    this.act(() => this._testimonialService.approveTestimonial(testimonial._id));
  }

  hide(testimonial: ITestimonial) {
    this.act(() => this._testimonialService.hideTestimonial(testimonial._id));
  }

  remove(testimonial: ITestimonial) {
    if (!confirm('Delete this testimonial permanently?')) return;
    this.act(() => this._testimonialService.deleteTestimonial(testimonial._id));
  }

  private act(call: () => any) {
    this.errorMessage.set('');
    this.successMessage.set('');
    call().subscribe({
      next: (res: any) => {
        this.successMessage.set(res.message);
        this.load();
      },
      error: (err: any) => this.errorMessage.set(getApiError(err)),
    });
  }
}
