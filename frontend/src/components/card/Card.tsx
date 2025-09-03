import React from 'react';
import styles from './Card.module.css';

type Agent = {
  agent_name: string;
  role: string;
  primary_responsibility: string;
  tool_access: string[];
  collaborates_with: string[];
  KPIs: string[];
  compliance_responsibilities: Array<{
    regulatory_body: string;
    obligation: string;
    reasoning: string;
  }>;
};

type DepartmentData = {
  department: string;
  business_location: string;
  target_markets: string[];
  industry: string;
  sub_industry: string;
  cluster: string[];
  company_size: string;
  budget: string;
  goal: string;
  attached_sops?: string;
  task_id: string;
  job_id: string;
  agents: Agent[];
};

type CardProps = {
  title: string;
  description: string;
  iconSrc: string;
  onClick?: () => void;
  vertical?: boolean;
  departmentData?: DepartmentData;
};

export const Card: React.FC<CardProps> = ({
  title,
  description,
  iconSrc,
  onClick,
  vertical = false,
  departmentData, // Available for future use
}) => {
  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      onClick?.();
    }
  };

  return (
    <div
      className={styles.frame}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : -1}
      onClick={onClick}
      onKeyDown={onClick ? handleKeyDown : undefined}
    >
      <div className={vertical ? styles.stack : styles.div}>
        <div className={styles['radix-icons-align-wrapper']}>
          <div className={styles['radix-icons-align']}>
            <img alt="" src={iconSrc} />
          </div>
        </div>
        <div className={styles['brand-aligner']}>{title}</div>
      </div>
      <p className={styles['text-wrapper']}>{description}</p>
    </div>
  );
};
