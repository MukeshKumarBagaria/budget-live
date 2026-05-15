import React from 'react';
import './formlayout.css';
import { PageTitle } from '../../ui/PageTitle';

/**
 * FormLayout — Full page wrapper composing PageTitle + body + buttons
 *
 * @param {object}  header   — { title, subtitle } for PageTitle
 * @param {React.ReactNode} actions  — Button components for the footer
 * @param {React.ReactNode} children — FormSection components
 */
const FormLayout = ({ header, actions, children }) => {
    return (
        <div className="form-layout">
            {header && (
                <PageTitle title={header.title} subtitle={header.subtitle} />
            )}
            
            <div className="form-card">
                <div className="form-layout__body">
                    {children}
                </div>
                
                {/* The ActionBar must be inside the card to stick inside the blue border */}
                {actions} 
            </div>
        </div>
    );
};

export default FormLayout;
