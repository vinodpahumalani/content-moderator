import { AnalyzeContentDto } from './analyze-content.dto';

describe('AnalyzeContentDto', () => {
  it('should create instance with text property', () => {
    const dto = new AnalyzeContentDto();
    dto.text = 'This is valid text';

    expect(dto.text).toBe('This is valid text');
    expect(typeof dto.text).toBe('string');
  });

  it('should have text property that can be set', () => {
    const dto = new AnalyzeContentDto();

    dto.text = 'test';
    expect(dto.text).toBe('test');
    expect('text' in dto).toBe(true);
  });
});
