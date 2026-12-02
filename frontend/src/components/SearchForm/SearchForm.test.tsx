import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchForm } from './SearchForm';

describe('SearchForm', () => {
  it('submits the text query and selected category', async () => {
    const user = userEvent.setup();
    const onSearch = jest.fn();
    render(<SearchForm categories={['Education']} onSearch={onSearch} />);

    await user.type(screen.getByLabelText('Buscar vídeos'), 'Spring');
    await user.selectOptions(screen.getByLabelText('Categoría'), 'Education');

    expect(onSearch).toHaveBeenLastCalledWith('Spring', 'Education');

    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(onSearch).toHaveBeenLastCalledWith('Spring', 'Education');
  });
});
