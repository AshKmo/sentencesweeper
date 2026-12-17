# SentenceSweeper

![SentenceSweeper's main page](./readme-images/sentencesweeper.png)

SentenceSweeper is a React-based interface over an AI-powered GenAI content detection system which collects user input and checks its originality. This detection system accepts 100 to 10,000 English characters, and provides an overall AI generation score with a confidence level, along with statistics on users' past submissions and the system's overall performance under the user's selected parameters.

## App Architecture 

Shown below is SentenceSweeper’s overall application architecture. SentenceSweeper’s stack primarily consists of a React/NodeJS frontend connected to a Python+FastAPI backend, which in turn communicates with an SQLite database for user authentication and history management and also a “sentencesweeper_model” module for receiving predictions and model statistics for displaying in the frontend. 

![Diagram of SentenceSweeper's code architecture](./readme-images/architecture.png)

## Execution Instructions 

To download and host a SentenceSweeper instance from your own server or PC, first either extract the source ZIP or clone the repository with the following command: 

git clone https://github.com/AshKmo/sentencesweeper.git 

### Dependencies 

To install the Python dependencies for the FastAPI backend, navigate to the “backend” folder in a terminal and run the following command: 

pip install -r requirements.txt 

To install all Node.JS and React dependencies for the React frontend, navigate to the “frontend” folder in a terminal and run the following command: 

npm install 

### Running 

Before running the backend, rename the file called “.env.example” in the “backend” folder to “.env” and replace the value “SECRET_KEY” with an arbitrary string at least 32 characters in length. This secret key will be used to encode JWT values and authentication will become meaningless if someone guesses it, so the responsibility is on you to ensure this key value is secure. 

To run the FastAPI backend, navigate to the “backend” folder in a terminal and run the following command: 

python -m uvicorn main:app --env-file .env --port 8000 

The backend will then be hosted on “http://localhost:8000”. The /docs documentation will also be available on “http://localhost:8000/docs”. 

To run the React frontend, first make sure the backend is running, then navigate to the “frontend” folder in a terminal and run the following command: 

npm start 

The frontend will then be available on “http://localhost:3000”. 

### Training the Model 

This app comes with a built-in pre-trained internal AI model for making predictions. However, if you wish to train this model yourself, navigate to the “backend” folder and run the following command. Be warned, however, that the training process is lengthy and can take as long as 5-10 minutes with the full dataset: 

python -m sentencesweeper_model.train 

### Running the Unit Tests 

A number of tests have been created to test the security aspects of the backend, including the field lengths, SQL injection protections, and Broken Access Control defences. To run these tests, go to the “backend” folder and run the following command: 

python -m pytest -s 

### Detection Evasion 

SentenceSweeper’s content detection algorithm, when left undefended, could potentially return very unexpected results in the case where characters within the text have been substituted with others that appear visually very similar to the originals. Thus, an attacker could potentially reduce the chance of the AI detection system classifying a piece of crafted text as AI-generated using this method. 

In order to determine whether our system was vulnerable to this attack, an experiment was planned in which 300 true positives from a series of test results obtained after the training process of the undefended model were split into three equal batches and then modified according to three different modifications. The modifications in question are as follows: 

- Substituting 1 in 10 letters in each text with look-alike Unicode characters 

- Inserting zero-width Unicode spacing characters for every 1 in 10 characters in each text 

- Replacing space and punctuation characters (‘ ‘, ‘.’, ‘,’, ‘?’, ‘!’) with visually similar Unicode characters 

The rate at which each piece of modified text evades the default threshold of 0.5 (seeing as this is likely to be the threshold most commonly chosen by the user) was then measured for each test batch. For the purposes of this experiment, it was expected that a **baseline evasion rate of 0%** should be achieved for a fully successful defence against each batch. 

In order to undertake this attack, the script “attacker.py” was created within the “advanced_security” subdirectory of the “backend” folder. The script retrieves the test result file for the original undefended model (“test_results.json” under “sentencesweeper_model/test_results” in the “backend”) folder, splits the true positives into three batches, performs the modifications described above, and plots the results. After executing the script against the undefended model, the results were the following: 

![Results of the advanced security test prior to defending the model](./readme-images/results-before.png)

Evidently, modifying the training data by substituting letters for look-alikes had the greatest impact, resulting in a 68% evasion rate against the prediction API, followed by invisible whitespace character introduction at 29%. However, it appears that replacing punctuation and spacing characters did not have a noticeable impact in this case, achieving the expected baseline of 0% without any defence applied. 

A defence was also implemented as seen in “unicode_normalise.py” under the “sentencesweeper_model” directory in the “backend” folder. This defence first applies Python’s in-built NFKC normalisation function to transform letters of a similar visual appearance to regular Latin letters into these regular characters. 

However, the defence also implements a hand-crafted normalisation technique that uses a modified variant of Unicode’s “confusables.txt” table (Unicode.org, 2025) to normalise characters from scripts other than the Latin script, as NFKC normalisation is of no help in this regard since it interprets these characters as legitimately different entities. Finally, as an additional precaution, the text is then re-encoded into ASCII and back to UTF-8 so that any characters that are not present in the regular ASCII character table, such as zerowidth spaces, are dropped. Although this does have the undesired side effect of removing characters such as those from various Asian languages, the original scope of the SentenceSweeper project itself did not intend to incorporate languages other than English, and the original models on which the project is based were not trained on these languages and so accuracy was never guaranteed in this case anyway. 

After processing the training data using the new security defence script and using this data to train a new “defended” model, the results of the attacker script were as follows: 

![Results of the advanced security test after defending the model](./readme-images/results-after.png)

Evidently, the defence results in a severely reduced evasion rate across the letter substitution (85% reduction) and whitespace character introduction (86% reduction) categories. Unfortunately, however, no category did achieve the baseline of 0%, and thus the problem of detection evasion in the context of these evasion methods remains an ultimately unsolved question. Unexpectedly, the rate at which texts whose punctuation and spacing characters were replaced actually increased from 0 to 9%, suggesting that this defence does come at the cost of allowing this particular modification technique to prevail to some extent. Additionally, the number of original true negatives allowed through the system dropped from 100% to 97%, indicating that another cost of the defence is that a small number of texts that would have been considered “human-authored” would now be classified as “AI-generated”, thereby potentially introducing a slightly higher rate of false positives and therefore false accusations against individuals in practice. Nevertheless, the returned benefit in exchange for these costs was 85% and 86% reductions in letter substitution and whitespace character introduction attacks, thereby significantly improving the model’s ability to successfully classify texts that were deliberately modified by an attacker. 

A backup of both the defended model and the original undefended model are available under the “model_data_backups” folder within the “sentencesweeper_model” module of the backend, so that both of these models can be analysed by independent parties. Moreover, “train.py” automatically adds a “unicode_defended” attribute to the metadata of a model that is being trained with the defence applied, which is then detected by “main.py” when it decides whether to apply the defence to real unseen predictions. Thus, the prediction process always processes feature data in the same way as in training. By default, the “train.py” script (which can be executed by running “python -m sentencesweeper_model.train” while navigated to the “backend” directory) trains a defended model. However, an undefended model can also be trained by changing the script’s “UNICODE_DEFEND” constant to “False”, located at the top of the script. 

## Acknowledgements 

- The initial implementation of the JWT OAuth2 authentication mechanism was informed by the code examples available at ( _OAuth2 with password (and hashing), bearer with JWT tokens - FastAPI_ , 2026) 

- All icon image assets used throughout the SentenceSweeper frontend, barring the SentenceSweeper logo itself (which remains copyright of Ashley Kollmorgen from 2026) were provided by the MUI library’s Material Icons available at ( _Material icons - material UI_ , n.d.) 

- Much of the code for the threshold explorer and waterfall charts is based on versions of the React Showcase code resources made available for use by Ricky Dong (Dong R, 2026a), the internals of which have been modified and refactored for our use case. Inspiration for the “APIProvider” component, which provides integrated authentication management and API access to child components, was also inspired by the design of Ricky Dong’s implementation of the “ApiProvider” component in this showcase 

- The unit tests for the security defences and length checks for each input seen under the “tests” subdirectory of the “backend” folder were developed in the style of the Week 10 demo tests available at (Dong R, 2026b) 

- The component of the advanced security defence “unicode_defence.py” in the “sentencesweeper_model” module in the backend was based on a modified version of the Unicode confusables table, confusables.txt, available at (Unicode.org, 2025) 

- Some of the code used to generate the bar charts for the advanced security attack simulation script was derived from the examples made available by the matplotlib library website available at ( _Bar label demo — Matplotlib 3.7.2 documentation_ , n.d.)

## References

- Tiangolo.com. (2026). _OAuth2 with password (and hashing), bearer with JWT tokens - FastAPI_ . [online] Available at: https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/ [Accessed 15 Nov. 2026]. 

- mui.com. (n.d.). _Material icons - material UI_ . [online] Available at: https://mui.com/material-ui/material-icons/ [Accessed 15 Nov. 2026]. 

- Dong R (2026a). _Week 8: 2026-HS2-COS30049-Computing Technology Innovation Project_ . [online] Available at: https://swinburne.instructure.com/courses/77371/pages/week-8? module_item_id=5825494 [Accessed 15 Nov. 2026]. 

- Dong R (2026b). _Week 10: 2026-HS2-COS30049-Computing Technology Innovation Project_ . [online] Available at: https://swinburne.instructure.com/courses/77371/pages/week-10? module_item_id=5825498 [Accessed 15 Nov. 2026]. 

- Unicode.org. (2025). [online] Available at: https://unicode.org/Public/security/latest/confusables.txt [Accessed 15 Nov. 2026]. 

- matplotlib.org. (n.d.). _Bar label demo — Matplotlib 3.7.2 documentation_ . [online] Available at: https://matplotlib.org/stable/gallery/lines_bars_and_markers/bar_label_demo.html [Accessed 15 Nov. 2026]. 

