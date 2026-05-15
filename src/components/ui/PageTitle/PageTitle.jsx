import React from 'react';
import './pagetitle.css';

/**
 * PageTitle — Blue banner displayed at the top of every process screen
 *
 * @param {string} title    — Main heading (e.g. "Create Demand Master")
 * @param {string} subtitle — Optional description line
 */
const PageTitle = ({ title, subtitle }) => (
    <div className="page-title">
        <h1 className="page-title__title">{title}</h1>
        {subtitle && <p className="page-title__subtitle">{subtitle}</p>}
    </div>
);

export default PageTitle;