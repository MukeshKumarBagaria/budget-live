import React from 'react';
import { Box, Typography, styled } from '@mui/material';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { colors } from '../../../utils/theme';

const SubHeaderContainer = styled(Box)({
  display: 'flex',
  alignItems: 'stretch',
  marginBottom: '20px',
  marginTop: '20px',
  width: '100%'
});

const YellowBar = styled(Box)({
  width: '4px',
  backgroundColor: colors.yellow[500],
  flexShrink: 0
});

const ContentBox = styled(Box)({
  backgroundColor: '#FFFBF0',
  width: '100%',
  padding: '10px 20px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
});

const TextColumn = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center'
});

const IconWrapper = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: colors.yellow[100],
  borderRadius: '50%',
  width: '24px',
  height: '24px',
  color: colors.yellow[700],
  flexShrink: 0,
  marginLeft: '16px'
});

/**
 * SectionTitle component — a visually accented header with a colored left bar,
 * optional subtitle, and an optional icon.
 *
 * @param {object}        props
 * @param {string}        props.title                   - Primary heading text displayed in blue.
 * @param {string}        [props.subText]               - Optional secondary text displayed below the title in yellow.
 * @param {boolean}       [props.showIcon=false]        - Whether to show the default ArrowDownward icon when no custom icon is provided.
 * @param {React.ReactNode} [props.icon]                - Custom icon element to render inside the icon wrapper. Overrides the default arrow icon.
 * @param {object}        [props.sx]                    - Optional MUI `sx` overrides for the outermost container (SubHeaderContainer).
 * @param {object}        [props.contentBoxSx]         - Optional MUI `sx` overrides for the content box (background area).
 * @param {object}        [props.yellowBarSx]          - Optional MUI `sx` overrides for the left yellow accent bar.
 * @param {object}        [props.titleSx]              - Optional MUI `sx` overrides for the title Typography.
 * @param {object}        [props.subTextSx]            - Optional MUI `sx` overrides for the subText Typography.
 * @param {object}        [props.iconWrapperSx]        - Optional MUI `sx` overrides for the icon wrapper Box.
 */

const SectionTitle = ({
  title,
  subText,
  showIcon = false,
  icon,
  actions,
  sx,
  contentBoxSx,
  yellowBarSx,
  titleSx,
  subTextSx,
  iconWrapperSx,
}) => (
  <SubHeaderContainer sx={sx}>
    <YellowBar sx={yellowBarSx} />
    <ContentBox sx={contentBoxSx}>
      <TextColumn>
        <Typography
          sx={{
            color: colors.blue[700],
            fontWeight: 600,
            fontSize: '1rem',
            lineHeight: 1.5,
            ...titleSx,
          }}
        >
          {title}
        </Typography>
        {subText && (
          <Typography
            sx={{
              color: colors.yellow[800],
              fontWeight: 500,
              fontSize: '0.88rem',
              marginTop: '6px',
              lineHeight: 1.2,
              ...subTextSx,
            }}
          >
            {subText}
          </Typography>
        )}
      </TextColumn>
      <Box sx={{ display: 'flex', alignItems: 'center', ml: 'auto' }}>
        {actions && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {actions}
          </Box>
        )}
        {(showIcon || icon) && (
          <IconWrapper sx={iconWrapperSx}>
            {icon ? icon : <ArrowDownwardIcon sx={{ fontSize: '1.2rem' }} />}
          </IconWrapper>
        )}
      </Box>
    </ContentBox>
  </SubHeaderContainer>
);

export default SectionTitle;