import {
  Component,
  Input,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnChanges,
  OnDestroy
} from '@angular/core';

import Chart from 'chart.js/auto';
import { ChartConfiguration } from 'chart.js';

/**
 * Reusable component that renders charts using Chart.js.
 * Supports different chart types and configurations.
 */
@Component({
  selector: 'app-performance-chart',
  templateUrl: './performance-chart.html',
  styleUrl: './performance-chart.css'
})
export class PerformanceChart implements AfterViewInit, OnChanges, OnDestroy{
  
  // Receive the chart configuration from the parent component.
  @Input({ required: true }) config!: ChartConfiguration;

  // Receive an accessible description of the chart.
  @Input({ required: true }) chartLabel!: string;

  // Access the canvas element used to render the chart.
  @ViewChild('chartCanvas')
  chartCanvas!: ElementRef<HTMLCanvasElement>;

  // Store the current Chart.js instance.
  private chart: Chart | null = null;

  /**
   * Creates the chart after the canvas becomes available.
   */
  ngAfterViewInit(): void {
    this.renderChart();
  }

  /**
   * Updates the chart whenever its input configuration changes.
   */
  ngOnChanges(): void {
    if (this.chartCanvas) {
      this.renderChart();
    }
  }

  /**
   * Renders the chart using the provided configuration.
   */
  private renderChart(): void {

    // Destroy the previous chart before creating a new one.
    this.chart?.destroy();

    // Apply consistent styling for the dark application theme.
    Chart.defaults.color = '#cbd5e1';
    Chart.defaults.borderColor = '#334155';
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;

    // Create a new chart using the canvas and configuration.
    this.chart = new Chart(
      this.chartCanvas.nativeElement,
      this.config
    );
  }

  /**
   * Releases chart resources when the component is destroyed.
   */
  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}
